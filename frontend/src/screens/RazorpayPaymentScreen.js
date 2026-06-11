import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Platform,
  Linking,
} from "react-native";
import RazorpayCheckout from "react-native-razorpay";
import { Colors, Shadows } from "../theme";
import { Card, showToast } from "../components/shared";
import {
  API_BASE_URL,
  admissionApi,
  patientApi,
  paymentApi,
} from "../services/api";

export default function RazorpayPaymentScreen({ navigation, route }) {
  const params = route?.params || {};
  const patientIdFromRoute = params.patientId || "";
  const pendingPatientPayload = params.pendingPatientPayload || null;
  const pendingAdmissionPayload = params.pendingAdmissionPayload || null;

  const [loading, setLoading] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [successDetails, setSuccessDetails] = useState(null);

  const [form, setForm] = useState({
    patientId: String(patientIdFromRoute),
    patientName: params.patientName || "",
    mobile: params.mobile || "",
    email: params.email || "",
    amount: params.amount ? String(params.amount) : "",
    purpose: params.purpose || "Hospital Bill Payment",
    paymentMode: params.paymentMode || "Online",
    incomeSource: params.incomeSource || "General Services",
  });

  const set = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const buildRazorpayOptions = (order) => ({
    key: order?.key,
    amount: order?.amount,
    currency: order?.currency || "INR",
    name: "HospioOne",
    description: form.purpose,
    order_id: order?.orderId,
    prefill: {
      name: form.patientName,
      email: form.email,
      contact: form.mobile,
    },
    notes: {
      patientId: form.patientId || "",
      purpose: form.purpose,
      paymentMode: form.paymentMode,
      incomeSource: form.incomeSource,
    },
    theme: {
      color: "#0D47A1",
    },
  });

  const verifyAndFinish = async (order, response) => {
    if (!order?.paymentDbId) {
      throw new Error("Payment order was not created correctly.");
    }

    if (!response?.razorpay_order_id || !response?.razorpay_payment_id) {
      throw new Error("Payment details were not returned by Razorpay.");
    }

    await paymentApi.verifyPayment({
      paymentDbId: order.paymentDbId,
      razorpayOrderId: response?.razorpay_order_id || response?.razorpayOrderId,
      razorpayPaymentId:
        response?.razorpay_payment_id || response?.razorpayPaymentId,
      razorpaySignature:
        response?.razorpay_signature || response?.razorpaySignature,
      paymentMode: form.paymentMode,
      incomeSource: form.incomeSource,
    });

    let createdPatient = null;

    if (pendingPatientPayload) {
      createdPatient = await patientApi.create(pendingPatientPayload);

      if (pendingAdmissionPayload) {
        await admissionApi.admit({
          ...pendingAdmissionPayload,
          patientId: createdPatient?.id || null,
        });
      }
    }

    setPaymentSuccess(true);
    setSuccessDetails({
      paymentDbId: order.paymentDbId,
      orderId: order.orderId,
      amount: order.amount,
      currency: order.currency || "INR",
      patientName: form.patientName || "Patient",
      purpose: form.purpose,
      paymentMode: form.paymentMode,
      patientId: createdPatient?.id || order.patientId || null,
      patientCode: createdPatient?.patientCode || null,
    });
    showToast("Payment successful");
  };

  const loadRazorpayCheckoutScript = () => {
    if (typeof window === "undefined") {
      return Promise.reject(
        new Error("Razorpay checkout is only available in the browser."),
      );
    }

    if (window.Razorpay) {
      return Promise.resolve();
    }

    return new Promise((resolve, reject) => {
      const existingScript = document.querySelector(
        'script[data-razorpay-checkout="true"]',
      );

      if (existingScript) {
        existingScript.addEventListener("load", () => resolve());
        existingScript.addEventListener("error", () =>
          reject(new Error("Failed to load Razorpay checkout.")),
        );
        return;
      }

      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.async = true;
      script.setAttribute("data-razorpay-checkout", "true");
      script.onload = () => resolve();
      script.onerror = () =>
        reject(new Error("Failed to load Razorpay checkout."));
      document.body.appendChild(script);
    });
  };

  const openBrowserCheckout = async (order) => {
    const browserHtml = buildBrowserCheckoutHtml({
      apiBaseUrl: API_BASE_URL,
      order,
      form,
      pendingPatientPayload,
      pendingAdmissionPayload,
    });

    const browserUrl = `data:text/html;charset=utf-8,${encodeURIComponent(
      browserHtml,
    )}`;

    await Linking.openURL(browserUrl);
  };

  const waitForPaymentCompletion = async (paymentDbId) => {
    const maxAttempts = 60;
    const delayMs = 2000;

    for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
      await new Promise((resolve) => setTimeout(resolve, delayMs));

      const paymentRecord = await paymentApi.getById(paymentDbId);
      const status = String(paymentRecord?.status || "").toUpperCase();

      if (status === "PAID") {
        return paymentRecord;
      }

      if (status === "FAILED") {
        throw new Error("Payment failed.");
      }
    }

    throw new Error("Payment confirmation timed out. Please check again.");
  };

  const resolveSavedPatientAfterBrowserPayment = async () => {
    const lookupValues = [
      form.mobile,
      form.patientName,
      form.patientId,
      form.patientCode,
    ]
      .map((value) => String(value || "").trim())
      .filter(Boolean);

    for (const value of lookupValues) {
      try {
        const result = await patientApi.lookup(value);
        const patient = Array.isArray(result) ? result[0] : result;

        if (patient?.id) {
          if (pendingAdmissionPayload) {
            try {
              await admissionApi.getActiveByPatient(patient.id);
            } catch {
              await admissionApi.admit({
                ...pendingAdmissionPayload,
                patientId: patient.id,
              });
            }
          }

          return patient;
        }
      } catch {
        // Try the next identifier.
      }
    }

    if (pendingPatientPayload) {
      const createdPatient = await patientApi.create(pendingPatientPayload);

      if (pendingAdmissionPayload) {
        try {
          await admissionApi.getActiveByPatient(createdPatient?.id);
        } catch {
          await admissionApi.admit({
            ...pendingAdmissionPayload,
            patientId: createdPatient?.id || null,
          });
        }
      }

      return createdPatient;
    }

    return null;
  };

  const validate = () => {
    if (!form.amount || Number(form.amount) <= 0) {
      showToast("Enter valid amount", "error");
      return false;
    }

    if (!form.mobile) {
      showToast("Enter mobile number", "error");
      return false;
    }

    return true;
  };

  const payNow = async () => {
    if (!validate()) return;

    try {
      setLoading(true);

      const order = await paymentApi.createOrder({
        patientId: form.patientId ? Number(form.patientId) : null,
        patientName: form.patientName,
        amount: Number(form.amount),
        purpose: form.purpose,
        paymentMode: form.paymentMode,
        incomeSource: form.incomeSource,
      });

      if (Platform.OS === "web") {
        await loadRazorpayCheckoutScript();
        const options = buildRazorpayOptions(order);

        await new Promise((resolve, reject) => {
          options.handler = async (paymentResult) => {
            try {
              await verifyAndFinish(order, paymentResult);
              resolve();
            } catch (err) {
              reject(err);
            }
          };

          options.modal = {
            ondismiss: () => reject(new Error("Payment cancelled")),
          };

          const checkout = new window.Razorpay(options);
          checkout.open();
        });
        return;
      }

      if (!RazorpayCheckout || typeof RazorpayCheckout.open !== "function") {
        await openBrowserCheckout(order);
        showToast("Payment opened in browser. Complete it there.");

        const paymentRecord = await waitForPaymentCompletion(order.paymentDbId);
        const resolvedPatient = await resolveSavedPatientAfterBrowserPayment();
        setPaymentSuccess(true);
        setSuccessDetails({
          paymentDbId: paymentRecord.id || order.paymentDbId,
          orderId: paymentRecord.razorpayOrderId || order.orderId,
          amount: paymentRecord.amount || order.amount,
          currency: paymentRecord.currency || order.currency || "INR",
          patientName: paymentRecord.patientName || form.patientName || "Patient",
          purpose: paymentRecord.purpose || form.purpose,
          paymentMode: paymentRecord.paymentMode || form.paymentMode,
          patientId:
            resolvedPatient?.id || paymentRecord.patientId || order.patientId || null,
          patientCode: resolvedPatient?.patientCode || paymentRecord.patientCode || null,
        });
        return;
      }

      const paymentResult = await RazorpayCheckout.open(
        buildRazorpayOptions(order),
      );

      await verifyAndFinish(order, paymentResult);
    } catch (error) {
      showToast(
        error?.description || error?.message || "Payment failed",
        "error",
      );
    } finally {
      setLoading(false);
    }
  };

  if (paymentSuccess) {
    return (
      <ScrollView
        style={styles.container}
        contentContainerStyle={{ paddingBottom: 24 }}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backBtn}
          >
            <Text style={styles.backText}>{"<"}</Text>
          </TouchableOpacity>

          <View style={{ flex: 1 }}>
            <Text style={styles.title}>Payment Success</Text>
            <Text style={styles.subtitle}>
              The payment is completed and the screen will stay here.
            </Text>
          </View>
        </View>

        <Card style={styles.successCard}>
          <Text style={styles.successTitle}>Payment completed successfully</Text>
          <Text style={styles.successText}>
            Patient: {successDetails?.patientName || form.patientName || "-"}
          </Text>
          <Text style={styles.successText}>
            Purpose: {successDetails?.purpose || form.purpose || "-"}
          </Text>
          <Text style={styles.successText}>
            Amount: {successDetails?.currency || "INR"}{" "}
            {successDetails?.amount ? Number(successDetails.amount) / 100 : 0}
          </Text>
          <Text style={styles.successText}>
            Payment ID: {successDetails?.paymentDbId || "-"}
          </Text>
          {successDetails?.patientCode ? (
            <Text style={styles.successText}>
              Patient Code: {successDetails.patientCode}
            </Text>
          ) : null}
          <Text style={styles.successHint}>
            You can remain on this success screen and go back when ready.
          </Text>
        </Card>
      </ScrollView>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingBottom: 24 }}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backBtn}
        >
          <Text style={styles.backText}>{"<"}</Text>
        </TouchableOpacity>

        <View style={{ flex: 1 }}>
          <Text style={styles.title}>Razorpay Payment</Text>
          <Text style={styles.subtitle}>Collect hospital bill payment</Text>
        </View>
      </View>

      <Card style={styles.card}>
        <View style={styles.field}>
          <Text style={styles.label}>Patient ID</Text>
          <TextInput
            style={styles.input}
            placeholder="Patient ID"
            placeholderTextColor="#90A4AE"
            value={form.patientId}
            onChangeText={(v) => set("patientId", v)}
            keyboardType="numeric"
          />
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Patient Name</Text>
          <TextInput
            style={styles.input}
            placeholder="Patient Name"
            placeholderTextColor="#90A4AE"
            value={form.patientName}
            onChangeText={(v) => set("patientName", v)}
          />
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Mobile Number *</Text>
          <TextInput
            style={styles.input}
            placeholder="Mobile Number"
            placeholderTextColor="#90A4AE"
            value={form.mobile}
            onChangeText={(v) => set("mobile", v)}
            keyboardType="phone-pad"
          />
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Email</Text>
          <TextInput
            style={styles.input}
            placeholder="Email"
            placeholderTextColor="#90A4AE"
            value={form.email}
            onChangeText={(v) => set("email", v)}
            keyboardType="email-address"
          />
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Amount ₹ *</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter amount"
            placeholderTextColor="#90A4AE"
            value={form.amount}
            onChangeText={(v) => set("amount", v)}
            keyboardType="numeric"
          />
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Purpose</Text>
          <TextInput
            style={styles.input}
            placeholder="Purpose"
            placeholderTextColor="#90A4AE"
            value={form.purpose}
            onChangeText={(v) => set("purpose", v)}
          />
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Payment Mode</Text>
          <TextInput
            style={styles.input}
            placeholder="Online"
            placeholderTextColor="#90A4AE"
            value={form.paymentMode}
            onChangeText={(v) => set("paymentMode", v)}
          />
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Income Source</Text>
          <TextInput
            style={styles.input}
            placeholder="OP Amount"
            placeholderTextColor="#90A4AE"
            value={form.incomeSource}
            onChangeText={(v) => set("incomeSource", v)}
          />
        </View>

        <TouchableOpacity
          style={[styles.button, loading && { opacity: 0.6 }]}
          onPress={payNow}
          disabled={loading}
        >
          <Text style={styles.buttonText}>
            {loading ? "Processing..." : "Pay with Razorpay"}
          </Text>
        </TouchableOpacity>
      </Card>
    </ScrollView>
  );
}

function buildBrowserCheckoutHtml({
  apiBaseUrl,
  order,
  form,
  pendingPatientPayload,
  pendingAdmissionPayload,
}) {
  const config = {
    apiBaseUrl,
    order,
    form,
    pendingPatientPayload,
    pendingAdmissionPayload,
  };

  const safeConfig = JSON.stringify(config).replace(/</g, "\\u003c");

  return `<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Razorpay Checkout</title>
    <style>
      body {
        margin: 0;
        font-family: Arial, sans-serif;
        background: #f5f7ff;
        color: #102a43;
        display: flex;
        min-height: 100vh;
        align-items: center;
        justify-content: center;
        padding: 24px;
      }
      .card {
        max-width: 560px;
        width: 100%;
        background: #fff;
        border-radius: 20px;
        padding: 24px;
        box-shadow: 0 12px 40px rgba(16, 42, 67, 0.15);
      }
      h1 { margin: 0 0 8px; font-size: 24px; }
      p { margin: 8px 0; line-height: 1.6; }
      .status {
        margin-top: 16px;
        padding: 12px 14px;
        border-radius: 12px;
        background: #eef5ff;
        font-weight: 700;
      }
      .success { background: #e8f5e9; color: #1b5e20; }
      .error { background: #ffebee; color: #b71c1c; }
      .small { font-size: 13px; color: #5c677d; }
    </style>
    <script src="https://checkout.razorpay.com/v1/checkout.js"></script>
  </head>
  <body>
    <div class="card">
      <h1>Razorpay Payment</h1>
      <p>Please complete the payment in the popup. This screen will show success or failure after the transaction.</p>
      <div id="status" class="status">Loading checkout...</div>
      <p class="small">If the popup does not open, check your browser pop-up settings.</p>
    </div>
    <script>
      const config = ${safeConfig};
      const statusEl = document.getElementById("status");
      const apiBaseUrl = config.apiBaseUrl;

      function setStatus(message, type) {
        statusEl.textContent = message;
        statusEl.className = "status" + (type ? " " + type : "");
      }

      function clean(value) {
        return value == null ? "" : String(value).trim();
      }

      async function postJson(path, payload) {
        const response = await fetch(apiBaseUrl + path, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

        const text = await response.text();
        let data = null;
        if (text) {
          try { data = JSON.parse(text); } catch (error) { data = { message: text }; }
        }

        if (!response.ok) {
          throw new Error((data && (data.message || data.error)) || "Request failed");
        }

        return data;
      }

      async function finishPayment(paymentResult) {
        setStatus("Verifying payment...", "");

        const verification = await postJson("/payments/verify", {
          paymentDbId: config.order.paymentDbId,
          razorpayOrderId: paymentResult.razorpay_order_id,
          razorpayPaymentId: paymentResult.razorpay_payment_id,
          razorpaySignature: paymentResult.razorpay_signature,
          paymentMode: config.form.paymentMode,
          incomeSource: config.form.incomeSource,
        });

        if (config.pendingPatientPayload) {
          const savedPatient = await postJson("/patients", config.pendingPatientPayload);

          if (config.pendingAdmissionPayload) {
            await postJson("/admissions", Object.assign({}, config.pendingAdmissionPayload, {
              patientId: savedPatient && savedPatient.id ? savedPatient.id : null,
            }));
          }
        }

        setStatus("Payment successful. You can return to the app now.", "success");
        return verification;
      }

      function openCheckout() {
        if (!window.Razorpay) {
          setStatus("Razorpay checkout failed to load.", "error");
          return;
        }

        const options = {
          key: config.order.key,
          amount: config.order.amount,
          currency: config.order.currency || "INR",
          name: "HospioOne",
          description: config.form.purpose,
          order_id: config.order.orderId,
          prefill: {
            name: clean(config.form.patientName),
            email: clean(config.form.email),
            contact: clean(config.form.mobile),
          },
          notes: {
            patientId: clean(config.form.patientId),
            purpose: clean(config.form.purpose),
            paymentMode: clean(config.form.paymentMode),
            incomeSource: clean(config.form.incomeSource),
          },
          theme: { color: "#0D47A1" },
          handler: async function (paymentResult) {
            try {
              await finishPayment(paymentResult);
            } catch (error) {
              setStatus(error.message || "Payment verification failed", "error");
            }
          },
          modal: {
            ondismiss: function () {
              setStatus("Payment cancelled.", "error");
            },
          },
        };

        const checkout = new window.Razorpay(options);
        checkout.open();
        setStatus("Checkout opened. Complete the payment popup.", "");
      }

      window.addEventListener("load", function () {
        if (!window.Razorpay) {
          setStatus("Razorpay failed to load. Please try again.", "error");
          return;
        }

        openCheckout();
      });
    </script>
  </body>
</html>`;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    padding: 16,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 14,
  },
  backBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.white,
    marginRight: 12,
    ...Shadows.card,
  },
  backText: {
    fontSize: 24,
    color: Colors.textPrimary,
    marginTop: -2,
  },
  title: {
    fontSize: 22,
    fontWeight: "800",
    color: Colors.textPrimary,
  },
  subtitle: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  card: {
    padding: 16,
  },
  successCard: {
    padding: 18,
    backgroundColor: "#E8F5E9",
  },
  successTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#1B5E20",
    marginBottom: 10,
  },
  successText: {
    fontSize: 14,
    color: Colors.textPrimary,
    fontWeight: "600",
    marginTop: 6,
  },
  successHint: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 12,
    lineHeight: 18,
  },
  field: {
    marginBottom: 14,
  },
  label: {
    fontSize: 13,
    fontWeight: "700",
    color: Colors.textPrimary,
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    color: Colors.textPrimary,
    backgroundColor: "#F8FAFF",
  },
  button: {
    backgroundColor: Colors.primaryDark,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 4,
  },
  buttonText: {
    color: "#fff",
    fontWeight: "800",
    fontSize: 15,
  },
});
