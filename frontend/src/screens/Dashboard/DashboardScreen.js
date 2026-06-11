// // import React, { useState, useEffect, useRef } from 'react';
// // import {
// //   View, Text, ScrollView, StyleSheet, TouchableOpacity, Animated,
// // } from 'react-native';
// // import { Colors, Shadows } from '../../theme';
// // import {
// //   StatCard, SectionHeader, Card, QuickAction,
// //   StatusBadge, TableHeader, TableRow, showToast,
// // } from '../../components/shared';
// // import { patients } from '../../data/mockData';
// // import { useAuth } from '../../context/AuthContext';

// // const alerts = [
// //   { id: 1, color: 'ðŸ”´', msg: '3 critical patients need attention', screen: 'Patients', type: 'danger' },
// //   { id: 2, color: 'ðŸŸ ', msg: '12 drugs low on stock in Pharmacy',  screen: 'Pharmacy', type: 'warning' },
// //   { id: 3, color: 'ðŸŸ¡', msg: '5 insurance bills pending review',   screen: 'Finance',  type: 'warning' },
// //   { id: 4, color: 'ðŸŸ¢', msg: '8 lab results ready for patients',   screen: 'Lab',      type: 'success' },
// // ];

// // function getGreeting() {
// //   const h = new Date().getHours();
// //   if (h < 12) return 'Good Morning';
// //   if (h < 17) return 'Good Afternoon';
// //   return 'Good Evening';
// // }

// // // Animated stat number counter
// // function AnimatedNumber({ value, style }) {
// //   const anim = useRef(new Animated.Value(0)).current;
// //   useEffect(() => {
// //     Animated.timing(anim, { toValue: 1, duration: 1000, useNativeDriver: false }).start();
// //   }, []);
// //   return <Text style={style}>{value}</Text>;
// // }

// // export default function DashboardScreen({ navigation }) {
// //   const { user } = useAuth();
// //   const [dismissed, setDismissed] = useState([]);
// //   const visible = alerts.filter(a => !dismissed.includes(a.id));

// //   const initials = user?.hospitalName
// //     ? user.hospitalName.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase()
// //     : 'HO';

// //   const today = new Date().toLocaleDateString('en-IN', {
// //     weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
// //   });

// //   // Entrance animations
// //   const bannerAnim  = useRef(new Animated.Value(0)).current;
// //   const statsAnim   = useRef(new Animated.Value(0)).current;
// //   const actionsAnim = useRef(new Animated.Value(0)).current;
// //   const tableAnim   = useRef(new Animated.Value(0)).current;

// //   // Module icon anims (staggered)
// //   const moduleAnims = useRef([0,1,2,3,4].map(() => new Animated.Value(0))).current;

// //   useEffect(() => {
// //     Animated.stagger(120, [
// //       Animated.spring(bannerAnim,  { toValue: 1, friction: 7, tension: 80, useNativeDriver: true }),
// //       Animated.spring(statsAnim,   { toValue: 1, friction: 7, tension: 80, useNativeDriver: true }),
// //       Animated.spring(actionsAnim, { toValue: 1, friction: 7, tension: 80, useNativeDriver: true }),
// //       Animated.spring(tableAnim,   { toValue: 1, friction: 7, tension: 80, useNativeDriver: true }),
// //     ]).start();

// //     Animated.stagger(80, moduleAnims.map(a =>
// //       Animated.spring(a, { toValue: 1, friction: 6, tension: 100, useNativeDriver: true })
// //     )).start();
// //   }, []);

// //   const makeSlide = (anim) => ({
// //     opacity: anim,
// //     transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [24, 0] }) }],
// //   });

// //   return (
// //     <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>

// //       {/* Welcome Banner */}
// //       <Animated.View style={[styles.banner, makeSlide(bannerAnim)]}>
// //         <View style={styles.bannerLeft}>
// //           <Text style={styles.greeting}>{getGreeting()} ðŸ‘‹</Text>
// //           <Text style={styles.hospitalName} numberOfLines={1}>
// //             {user?.hospitalName || 'HospioOne'}
// //           </Text>
// //           <Text style={styles.date}>{today}</Text>
// //         </View>
// //         <TouchableOpacity style={styles.avatar} onPress={() => navigation.navigate('Settings')}>
// //           <Text style={styles.avatarText}>{initials}</Text>
// //         </TouchableOpacity>
// //       </Animated.View>

// //       {/* Stat Cards */}
// //       <Animated.View style={makeSlide(statsAnim)}>
// //         <SectionHeader title="Today's Overview" />
// //         <View style={styles.statsRow}>
// //           <StatCard label="Total Patients"  value="1,284" sub="â†‘12 today"   icon="ðŸ¥" color={Colors.primary} />
// //           <StatCard label="Doctors on Duty" value="38"    sub="of 52 total" icon="ðŸ‘¨â€âš•ï¸" color={Colors.teal}    />
// //         </View>
// //         <View style={[styles.statsRow, { marginTop: 8 }]}>
// //           <StatCard label="Beds Occupied"   value="196"   sub="of 240 beds"  icon="ðŸ›ï¸" color={Colors.warning} />
// //           <StatCard label="Today's Revenue" value="â‚¹2.4L" sub="â†‘8% vs yday" icon="ðŸ’°" color={Colors.purple}  />
// //         </View>
// //       </Animated.View>

// //       {/* Quick Actions */}
// //       <Animated.View style={makeSlide(actionsAnim)}>
// //         <SectionHeader title="Quick Actions" />
// //         <View style={styles.statsRow}>
// //           <QuickAction label="Admit Patient" icon="âž•" color={Colors.primary}
// //             onPress={() => { showToast('Opening Patientsâ€¦'); navigation.navigate('Patients'); }} />
// //           <QuickAction label="New Appt"      icon="ðŸ“…" color={Colors.teal}
// //             onPress={() => { showToast('Opening Doctorsâ€¦');  navigation.navigate('Doctors');  }} />
// //           <QuickAction label="Generate Bill" icon="ðŸ§¾" color={Colors.purple}
// //             onPress={() => { showToast('Opening Financeâ€¦');  navigation.navigate('Finance');  }} />
// //           <QuickAction label="View Reports"  icon="ðŸ“Š" color={Colors.warning}
// //             onPress={() => { showToast('Opening Reportsâ€¦');  navigation.navigate('Reports');  }} />
// //         </View>
// //       </Animated.View>

// //       {/* Module shortcuts */}
// //       <SectionHeader title="Modules" action="All Modules" onAction={() => navigation.navigate('More')} />
// //       <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.moduleRow}>
// //         {[
// //           { icon: 'ðŸ’Š', name: 'Pharmacy', screen: 'Pharmacy',     color: Colors.success },
// //           { icon: 'ðŸ§ª', name: 'Lab',      screen: 'Lab',          color: Colors.purple  },
// //           { icon: 'ðŸ›ï¸', name: 'Wards',    screen: 'Wards',        color: Colors.teal    },
// //           { icon: 'ðŸ‘¥', name: 'Staff',    screen: 'Staff',        color: Colors.primary },
// //           { icon: 'ðŸ§¹', name: 'Keeping',  screen: 'Housekeeping', color: Colors.warning },
// //         ].map((m, i) => (
// //           <Animated.View key={m.screen} style={{
// //             transform: [{
// //               scale: moduleAnims[i],
// //             }, {
// //               translateY: moduleAnims[i].interpolate({ inputRange: [0, 1], outputRange: [20, 0] }),
// //             }],
// //             opacity: moduleAnims[i],
// //           }}>
// //             <TouchableOpacity
// //               style={styles.moduleChip}
// //               onPress={() => navigation.navigate(m.screen)}
// //               activeOpacity={0.75}
// //             >
// //               <View style={[styles.moduleIcon, { backgroundColor: m.color + '20' }]}>
// //                 <Text style={{ fontSize: 22 }}>{m.icon}</Text>
// //               </View>
// //               <Text style={styles.moduleLabel}>{m.name}</Text>
// //             </TouchableOpacity>
// //           </Animated.View>
// //         ))}
// //       </ScrollView>

// //       {/* Recent Patients */}
// //       <Animated.View style={makeSlide(tableAnim)}>
// //         <SectionHeader
// //           title="Recent Patients"
// //           action="View All"
// //           onAction={() => navigation.navigate('Patients')}
// //         />
// //         <Card>
// //           <TableHeader columns={['Name', 'Dept', 'Status']} widths={[120, 110, 100]} />
// //           {patients.slice(0, 4).map(p => (
// //             <TableRow
// //               key={p.id}
// //               columns={['Name', 'Dept', 'Status']}
// //               widths={[120, 110, 100]}
// //               data={[p.name, p.dept, <StatusBadge key={p.id} status={p.status} />]}
// //               onPress={() => navigation.navigate('Patients')}
// //             />
// //           ))}
// //         </Card>
// //       </Animated.View>

// //       {/* Alerts */}
// //       <SectionHeader
// //         title={`Alerts (${visible.length})`}
// //         action={visible.length ? 'Dismiss All' : ''}
// //         onAction={() => setDismissed(alerts.map(a => a.id))}
// //       />
// //       <View style={styles.alertCard}>
// //         {visible.length === 0 && (
// //           <Text style={{ color: Colors.success, textAlign: 'center', padding: 12, fontWeight: '600' }}>
// //             âœ… All clear! No active alerts.
// //           </Text>
// //         )}
// //         {visible.map(a => (
// //           <View key={a.id} style={styles.alertRow}>
// //             <TouchableOpacity style={{ flex: 1 }} onPress={() => navigation.navigate(a.screen)}>
// //               <Text style={styles.alertItem}>{a.color}  {a.msg}</Text>
// //             </TouchableOpacity>
// //             <TouchableOpacity onPress={() => setDismissed(prev => [...prev, a.id])}>
// //               <Text style={styles.alertDismiss}>âœ•</Text>
// //             </TouchableOpacity>
// //           </View>
// //         ))}
// //       </View>

// //       <View style={{ height: 40 }} />
// //     </ScrollView>
// //   );
// // }

// // const styles = StyleSheet.create({
// //   container: { flex: 1, backgroundColor: Colors.background, paddingHorizontal: 16, paddingTop: 16 },

// //   banner: {
// //     flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
// //     backgroundColor: Colors.primaryDark,
// //     borderRadius: 20, padding: 18, marginBottom: 12,
// //     shadowColor: Colors.primaryDark,
// //     shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.22, shadowRadius: 10, elevation: 5,
// //   },
// //   bannerLeft:   { flex: 1 },
// //   greeting:     { fontSize: 13, color: 'rgba(255,255,255,0.6)', fontWeight: '600' },
// //   hospitalName: { fontSize: 18, fontWeight: '800', color: '#fff', marginTop: 2 },
// //   date:         { fontSize: 11, color: 'rgba(255,255,255,0.4)', marginTop: 4 },
// //   avatar: {
// //     width: 46, height: 46, borderRadius: 23,
// //     backgroundColor: Colors.cyan,
// //     justifyContent: 'center', alignItems: 'center', marginLeft: 12,
// //   },
// //   avatarText: { color: '#fff', fontWeight: '800', fontSize: 16 },

// //   statsRow:   { flexDirection: 'row', marginTop: 4 },

// //   moduleRow:  { paddingHorizontal: 4, paddingBottom: 8 },
// //   moduleChip: { alignItems: 'center', marginHorizontal: 8, width: 64 },
// //   moduleIcon: { width: 54, height: 54, borderRadius: 16, justifyContent: 'center', alignItems: 'center', marginBottom: 6 },
// //   moduleLabel:{ fontSize: 10, fontWeight: '700', color: Colors.textPrimary, textAlign: 'center' },

// //   alertCard:    { backgroundColor: Colors.white, borderRadius: 14, padding: 14, ...Shadows.card },
// //   alertRow:     { flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderColor: Colors.border },
// //   alertItem:    { fontSize: 13, color: Colors.textPrimary, paddingVertical: 10, flex: 1 },
// //   alertDismiss: { fontSize: 14, color: Colors.textSecondary, paddingHorizontal: 8, paddingVertical: 10 },
// // });



















































// import React, { useState, useEffect, useRef } from 'react';
// import {
//   View, Text, ScrollView, StyleSheet, TouchableOpacity, Animated,
// } from 'react-native';
// import { Colors, Shadows } from '../../theme';
// import {
//   StatCard, SectionHeader, Card, QuickAction,
//   StatusBadge, TableHeader, TableRow, showToast,
// } from '../../components/shared';
// import { patients } from '../../data/mockData';
// import { useAuth } from '../../context/AuthContext';

// const alerts = [
//   { id: 1, color: 'ðŸ”´', msg: '3 critical patients need attention', screen: 'Patients', type: 'danger' },
//   { id: 2, color: 'ðŸŸ ', msg: '12 drugs low on stock in Pharmacy', screen: 'Pharmacy', type: 'warning' },
//   { id: 3, color: 'ðŸŸ¡', msg: '5 insurance bills pending review', screen: 'Finance', type: 'warning' },
//   { id: 4, color: 'ðŸŸ¢', msg: '8 lab results ready for patients', screen: 'Lab', type: 'success' },
// ];

// function getGreeting() {
//   const h = new Date().getHours();
//   if (h < 12) return 'Good Morning';
//   if (h < 17) return 'Good Afternoon';
//   return 'Good Evening';
// }

// function AnimatedNumber({ value, style }) {
//   const anim = useRef(new Animated.Value(0)).current;

//   useEffect(() => {
//     Animated.timing(anim, {
//       toValue: 1,
//       duration: 1000,
//       useNativeDriver: false,
//     }).start();
//   }, []);

//   return <Text style={style}>{value}</Text>;
// }

// export default function DashboardScreen({ navigation }) {
//   const { user } = useAuth();
//   const [dismissed, setDismissed] = useState([]);

//   const visible = alerts.filter(a => !dismissed.includes(a.id));

//   const initials = user?.hospitalName
//     ? user.hospitalName
//         .split(' ')
//         .map(w => w[0])
//         .slice(0, 2)
//         .join('')
//         .toUpperCase()
//     : 'HO';

//   const today = new Date().toLocaleDateString('en-IN', {
//     weekday: 'long',
//     day: 'numeric',
//     month: 'long',
//     year: 'numeric',
//   });

//   const bannerAnim = useRef(new Animated.Value(0)).current;
//   const statsAnim = useRef(new Animated.Value(0)).current;
//   const actionsAnim = useRef(new Animated.Value(0)).current;
//   const tableAnim = useRef(new Animated.Value(0)).current;

//   useEffect(() => {
//     Animated.stagger(120, [
//       Animated.spring(bannerAnim, {
//         toValue: 1,
//         friction: 7,
//         tension: 80,
//         useNativeDriver: true,
//       }),
//       Animated.spring(statsAnim, {
//         toValue: 1,
//         friction: 7,
//         tension: 80,
//         useNativeDriver: true,
//       }),
//       Animated.spring(actionsAnim, {
//         toValue: 1,
//         friction: 7,
//         tension: 80,
//         useNativeDriver: true,
//       }),
//       Animated.spring(tableAnim, {
//         toValue: 1,
//         friction: 7,
//         tension: 80,
//         useNativeDriver: true,
//       }),
//     ]).start();
//   }, []);

//   const makeSlide = (anim) => ({
//     opacity: anim,
//     transform: [
//       {
//         translateY: anim.interpolate({
//           inputRange: [0, 1],
//           outputRange: [24, 0],
//         }),
//       },
//     ],
//   });

/*
  const quickActions = [
    {
      label: 'Appointment',
      icon: '📅',
      color: Colors.primary,
      screen: 'Appointments',
      params: { mode: 'admit' },
      toast: 'Opening appointments…',
    },
    {
      label: 'Admit Patient',
      icon: '➕',
      color: Colors.success,
      screen: 'AddPatient',
      toast: 'Opening admit patient…',
    },
    {
      label: 'Doctors',
      icon: '👨‍⚕️',
      color: Colors.purple,
      screen: 'Doctors',
      toast: 'Opening doctors…',
    },
    {
      label: 'Staff',
      icon: '👥',
      color: Colors.teal,
      screen: 'Staff',
      toast: 'Opening staff…',
    },
    {
      label: 'Lab',
      icon: '🧪',
      color: Colors.cyan,
      screen: 'Lab',
      toast: 'Opening lab…',
    },
    {
      label: 'Operation',
      icon: '🏥',
      color: Colors.warning,
      screen: 'OperationTheater',
      toast: 'Opening operation theater…',
    },
    {
      label: 'Blood Bank',
      icon: '🩸',
      color: Colors.danger,
      screen: 'BloodBank',
      toast: 'Opening blood bank…',
    },
    {
      label: 'Pharmacy',
      icon: '💊',
      color: Colors.primaryDark,
      screen: 'Pharmacy',
      toast: 'Opening pharmacy…',
    },
    {
      label: 'Discharge',
      icon: '🏠',
      color: Colors.cyanDark,
      screen: 'Discharge',
      toast: 'Opening discharge desk…',
    },
    {
      label: 'Security',
      icon: '🛡️',
      color: Colors.primaryLight,
      screen: 'AddSecurity',
      toast: 'Opening security…',
    },
  ];

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <Animated.View style={[styles.banner, makeSlide(bannerAnim)]}>
        <View style={styles.bannerLeft}>
          <Text style={styles.greeting}>{getGreeting()} ðŸ‘‹</Text>

          <Text style={styles.hospitalName} numberOfLines={1}>
            {user?.hospitalName || 'HospioOne'}
          </Text>

          <Text style={styles.date}>{today}</Text>
        </View>

        <TouchableOpacity
          style={styles.avatar}
          onPress={() => navigation.navigate('Settings')}
        >
          <Text style={styles.avatarText}>{initials}</Text>
        </TouchableOpacity>
      </Animated.View>

      {apiStatus !== 'online' && (
        <View
          style={[
            styles.connectionBanner,
            apiStatus === 'offline'
              ? styles.connectionBannerOffline
              : styles.connectionBannerPartial,
          ]}
        >
          <Text style={styles.connectionLabel}>
            {apiStatus === 'loading' ? 'Checking backend...' : 'Backend status'}
          </Text>
          <Text style={styles.connectionText}>
            {apiMessage ||
              (apiStatus === 'loading'
                ? 'Connecting to API...'
                : 'Using the configured API URL.')}
          </Text>
        </View>
      )}

      <Animated.View style={makeSlide(statsAnim)}>
        <SectionHeader title="Today's Overview" />

        <View style={styles.statsRow}>
          <StatCard
            label="Total Patients"
            value={String(stats.totalPatients)}
            sub={`â†‘${stats.todayPatients} today`}
            icon="ðŸ¥"
            color={Colors.primary}
          />

          <StatCard
            label="Admitted"
            value={String(stats.admittedPatients)}
            sub="Currently admitted"
            icon="ðŸ›ï¸"
            color={Colors.warning}
          />
        </View>

        <View style={[styles.statsRow, { marginTop: 8 }]}>
          <StatCard
            label="Doctors on Duty"
            value={String(stats.doctorsOnDuty)}
            sub={`of ${stats.totalDoctors} total`}
            icon="ðŸ‘¨â€âš•ï¸"
            color={Colors.teal}
          />

          <StatCard
            label="Today's Revenue"
            value={stats.todayRevenue}
            sub="Live data"
            icon="ðŸ’°"
            color={Colors.purple}
          />
        </View>
      </Animated.View>

      <Animated.View style={makeSlide(actionsAnim)}>
        <SectionHeader title="Quick Actions" />

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.quickScroll}
        >
          {quickActions.map((item) => (
            <QuickAction
              key={item.label}
              label={item.label}
              icon={item.icon}
              color={item.color}
              onPress={() => {
                showToast(item.toast);
                navigation.navigate(item.screen, item.params || {});
              }}
            />
          ))}
        </ScrollView>
      </Animated.View>

      <Animated.View style={makeSlide(tableAnim)}>
        <SectionHeader
          title="Recent Patients"
          action="View All"
          onAction={() => navigation.navigate('Patients')}
        />

        <Card>
          <TableHeader columns={['Name', 'Dept', 'Status']} widths={[120, 110, 100]} />

          {recentPatients.length === 0 ? (
            <Text style={styles.emptyText}>No patients found</Text>
          ) : (
            recentPatients.map((p) => (
              <TableRow
                key={p.id}
                columns={['Name', 'Dept', 'Status']}
                widths={[120, 110, 100]}
                data={[
                  p.name || `${p.firstName || ''} ${p.lastName || ''}`,
                  p.dept || p.department || 'General',
                  <StatusBadge key={p.id} status={p.status || 'Active'} />,
                ]}
                onPress={() => navigation.navigate('Patients')}
              />
            ))
          )}
        </Card>
      </Animated.View>

      <SectionHeader
        title={`Alerts (${visible.length})`}
        action={visible.length ? 'Dismiss All' : ''}
        onAction={() => setDismissed(alerts.map(a => a.id))}
      />

      <View style={styles.alertCard}>
        {visible.length === 0 && (
          <Text style={styles.emptyAlert}>
            âœ… All clear! No active alerts.
          </Text>
        )}

        {visible.map(a => (
          <View key={a.id} style={styles.alertRow}>
            <TouchableOpacity
              style={{ flex: 1 }}
              onPress={() => navigation.navigate(a.screen)}
            >
              <Text style={styles.alertItem}>
                {a.color} {a.msg}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => setDismissed(prev => [...prev, a.id])}>
              <Text style={styles.alertDismiss}>âœ•</Text>
            </TouchableOpacity>
          </View>
        ))}
      </View>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
  }
*/

import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Colors, Shadows } from '../../theme';
import {
  Card,
  QuickAction,
  SectionHeader,
  showToast,
  StatCard,
  StatusBadge,
  TableHeader,
  TableRow,
} from '../../components/shared';
import { useAuth } from '../../context/AuthContext';
import { admissionApi, dashboardApi, operationApi, patientApi } from '../../services/api';

const alerts = [];

function getGreeting() {
  const hour = new Date().getHours();

  if (hour < 12) return 'Good Morning';
  if (hour < 17) return 'Good Afternoon';
  return 'Good Evening';
}

function enrichPatients(patients, admissions, operations) {
  const admissionMap = new Map();
  admissions.forEach((admission) => {
    const patientId = String(admission?.patientId || '');
    if (!patientId) return;
    const list = admissionMap.get(patientId) || [];
    list.push(admission);
    admissionMap.set(patientId, list);
  });

  const operationMap = new Map();
  operations.forEach((operation) => {
    const patientId = String(operation?.patientId || '');
    if (!patientId) return;
    const list = operationMap.get(patientId) || [];
    list.push(operation);
    operationMap.set(patientId, list);
  });

  return patients.map((patient) => {
    const patientId = String(patient?.id || '');
    const patientAdmissions = admissionMap.get(patientId) || [];
    const patientOperations = operationMap.get(patientId) || [];

    return {
      ...patient,
      status: derivePatientStatus(patient, patientAdmissions, patientOperations),
    };
  });
}

function derivePatientStatus(patient, admissions, operations) {
  if (
    admissions.some(
      (item) => String(item?.status || '').trim().toLowerCase() === 'discharged',
    )
  ) {
    return 'Discharged';
  }

  if (
    operations.some((item) => {
      const status = String(item?.status || '').toLowerCase();
      return (
        status.includes('in progress') ||
        status.includes('scheduled') ||
        status.includes('started') ||
        status.includes('ongoing')
      );
    })
  ) {
    return 'Operation Theater';
  }

  const activeAdmission = admissions.find(
    (item) => String(item?.status || '').trim().toLowerCase() === 'admitted',
  );

  if (activeAdmission) {
    return activeAdmission.wardName ? 'Ward' : 'Admitted';
  }

  return String(patient?.status || '').trim() || 'Active';
}

export default function DashboardScreen({ navigation }) {
  const { user } = useAuth();
  const [dismissed, setDismissed] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [apiStatus, setApiStatus] = useState('loading');
  const [apiMessage, setApiMessage] = useState('');
  const [recentPatients, setRecentPatients] = useState([]);
  const [stats, setStats] = useState({
    totalPatients: 0,
    todayPatients: 0,
    admittedPatients: 0,
    wardPatients: 0,
    operationPatients: 0,
    dischargedPatients: 0,
    doctorsOnDuty: 0,
    presentDoctors: 0,
    absentDoctors: 0,
    totalDoctors: 0,
    bedsOccupied: 0,
    totalBeds: 0,
    todayRevenue: '₹0',
  });

  const bannerAnim = useRef(new Animated.Value(0)).current;
  const statsAnim = useRef(new Animated.Value(0)).current;
  const actionsAnim = useRef(new Animated.Value(0)).current;
  const tableAnim = useRef(new Animated.Value(0)).current;

  const visible = alerts.filter((alert) => !dismissed.includes(alert.id));
  const initials = (user?.hospitalName || 'HO')
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const today = new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const quickActions = [
    {
      label: 'Appointment',
      icon: '📅',
      color: Colors.primary,
      screen: 'Appointments',
      params: { mode: 'admit' },
      toast: 'Opening appointments...',
    },
    {
      label: 'Admit Patient',
      icon: '➕',
      color: Colors.success,
      screen: 'AddPatient',
      toast: 'Opening admit patient...',
    },
    {
      label: 'Doctors',
      icon: '👨‍⚕️',
      color: Colors.purple,
      screen: 'Doctors',
      toast: 'Opening doctors...',
    },
    {
      label: 'Staff',
      icon: '👥',
      color: Colors.teal,
      screen: 'Staff',
      toast: 'Opening staff...',
    },
    {
      label: 'Lab',
      icon: '🧪',
      color: Colors.cyan,
      screen: 'Lab',
      toast: 'Opening lab...',
    },
    {
      label: 'Operation',
      icon: '🏥',
      color: Colors.warning,
      screen: 'OperationTheater',
      toast: 'Opening operation theater...',
    },
    {
      label: 'Blood Bank',
      icon: '🩸',
      color: Colors.danger,
      screen: 'BloodBank',
      toast: 'Opening blood bank...',
    },
    {
      label: 'Pharmacy',
      icon: '💊',
      color: Colors.primaryDark,
      screen: 'Pharmacy',
      toast: 'Opening pharmacy...',
    },
    {
      label: 'Wards',
      icon: '🏥',
      color: Colors.teal,
      screen: 'Wards',
      toast: 'Opening wards...',
    },
    {
      label: 'Discharge',
      icon: '🏠',
      color: Colors.cyanDark,
      screen: 'Discharge',
      toast: 'Opening discharge desk...',
    },
    {
      label: 'Assign Task',
      icon: '🛡️',
      color: Colors.primaryLight,
      screen: 'AddAssignTask',
      toast: 'Opening assign task...',
    },
  ];

  const makeSlide = (anim) => ({
    opacity: anim,
    transform: [
      {
        translateY: anim.interpolate({
          inputRange: [0, 1],
          outputRange: [24, 0],
        }),
      },
    ],
  });

  const loadDashboardData = async () => {
    setRefreshing(true);
    setApiStatus('loading');

    try {
      const [statsResponse, recentResponse, admissionsResponse, operationsResponse] = await Promise.all([
        dashboardApi.getStats(),
        patientApi.getRecent(),
        admissionApi.getAll(),
        operationApi.getAll(),
      ]);

      const nextStats = statsResponse?.data || statsResponse || {};
      setStats((prev) => ({
        ...prev,
        ...nextStats,
        doctorsOnDuty:
          nextStats.doctorsOnDuty ?? nextStats.presentDoctors ?? prev.doctorsOnDuty,
        presentDoctors:
          nextStats.presentDoctors ?? nextStats.doctorsOnDuty ?? prev.presentDoctors,
        absentDoctors: nextStats.absentDoctors ?? prev.absentDoctors,
        todayRevenue:
          nextStats.todayRevenueDisplay ??
          nextStats.todayRevenue ??
          prev.todayRevenue ??
          '₹0',
      }));

      const nextRecentPatients = Array.isArray(recentResponse)
        ? recentResponse
        : recentResponse?.data || recentResponse?.content || recentResponse?.items || [];
      const enrichedRecentPatients = enrichPatients(
        nextRecentPatients,
        Array.isArray(admissionsResponse) ? admissionsResponse : [],
        Array.isArray(operationsResponse) ? operationsResponse : [],
      );
      setRecentPatients(enrichedRecentPatients);

      setApiStatus('online');
      setApiMessage('Connected to backend successfully.');
    } catch (error) {
      setApiStatus('offline');
      setApiMessage(error?.message || 'Unable to reach backend. Showing cached values.');
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    Animated.stagger(120, [
      Animated.spring(bannerAnim, {
        toValue: 1,
        friction: 7,
        tension: 80,
        useNativeDriver: true,
      }),
      Animated.spring(statsAnim, {
        toValue: 1,
        friction: 7,
        tension: 80,
        useNativeDriver: true,
      }),
      Animated.spring(actionsAnim, {
        toValue: 1,
        friction: 7,
        tension: 80,
        useNativeDriver: true,
      }),
      Animated.spring(tableAnim, {
        toValue: 1,
        friction: 7,
        tension: 80,
        useNativeDriver: true,
      }),
    ]).start();

    loadDashboardData();

    const unsubscribe = navigation.addListener('focus', () => {
      loadDashboardData();
    });

    return unsubscribe;
  }, []);

  const onRefresh = () => {
    loadDashboardData();
  };

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      <Animated.View style={[styles.banner, makeSlide(bannerAnim)]}>
        <View style={styles.bannerLeft}>
          <Text style={styles.greeting}>{getGreeting()} 👋</Text>
          <Text style={styles.hospitalName} numberOfLines={1}>
            {user?.hospitalName || 'HospioOne'}
          </Text>
          <Text style={styles.date}>{today}</Text>
        </View>

        <TouchableOpacity
          style={styles.avatar}
          onPress={() => navigation.navigate('Settings')}
        >
          <Text style={styles.avatarText}>{initials}</Text>
        </TouchableOpacity>
      </Animated.View>

      {apiStatus !== 'online' && (
        <View
          style={[
            styles.connectionBanner,
            apiStatus === 'offline'
              ? styles.connectionBannerOffline
              : styles.connectionBannerPartial,
          ]}
        >
          <Text style={styles.connectionLabel}>
            {apiStatus === 'loading' ? 'Checking backend...' : 'Backend status'}
          </Text>
          <Text style={styles.connectionText}>
            {apiMessage ||
              (apiStatus === 'loading'
                ? 'Connecting to API...'
                : 'Using the configured API URL.')}
          </Text>
        </View>
      )}

      <Animated.View style={makeSlide(statsAnim)}>
        <SectionHeader title="Today's Overview" />

        <View style={styles.statsRow}>
          <StatCard
            label="Total Patients"
            value={String(stats.totalPatients)}
            sub={`↑${stats.todayPatients} today`}
            icon="🏥"
            color={Colors.primary}
          />

          <StatCard
            label="Admitted"
            value={String(stats.admittedPatients)}
            sub={`Ward ${stats.wardPatients || 0} • OT ${stats.operationPatients || 0} • Discharged ${stats.dischargedPatients || 0}`}
            icon="🛏️"
            color={Colors.warning}
          />
        </View>

        <View style={[styles.statsRow, { marginTop: 8 }]}>
          <StatCard
            label="Doctors on Duty"
            value={String(stats.doctorsOnDuty || stats.presentDoctors)}
            sub={`${stats.presentDoctors} present • ${stats.absentDoctors} absent of ${stats.totalDoctors} total`}
            icon="👨‍⚕️"
            color={Colors.teal}
          />

          <StatCard
            label="Today's Revenue"
            value={stats.todayRevenue || '₹0'}
            sub="Updated from finance records"
            icon="💰"
            color={Colors.purple}
          />
        </View>
      </Animated.View>

      <Animated.View style={makeSlide(actionsAnim)}>
        <SectionHeader title="Quick Actions" />

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.quickScroll}
        >
          {quickActions.map((item) => (
            <QuickAction
              key={item.label}
              label={item.label}
              icon={item.icon}
              color={item.color}
              onPress={() => {
                showToast(item.toast);
                navigation.navigate(item.screen, item.params || {});
              }}
            />
          ))}
        </ScrollView>
      </Animated.View>

      <Animated.View style={makeSlide(tableAnim)}>
        <SectionHeader
          title="Recent Patients"
          action="View All"
          onAction={() => navigation.navigate('Patients')}
        />

        <Card>
          <TableHeader columns={['Name', 'Dept', 'Status']} widths={[120, 110, 100]} />

          {recentPatients.length === 0 ? (
            <Text style={styles.emptyText}>No patients found</Text>
          ) : (
            recentPatients.map((patient) => (
              <TableRow
                key={patient.id}
                columns={['Name', 'Dept', 'Status']}
                widths={[120, 110, 100]}
                data={[
                  patient.name || `${patient.firstName || ''} ${patient.lastName || ''}`.trim(),
                  patient.dept || patient.department || 'General',
                  <StatusBadge key={patient.id} status={patient.status || 'Active'} />,
                ]}
                onPress={() => navigation.navigate('Patients')}
              />
            ))
          )}
        </Card>
      </Animated.View>

      <SectionHeader
        title={`Alerts (${visible.length})`}
        action={visible.length ? 'Dismiss All' : ''}
        onAction={() => setDismissed(alerts.map((alert) => alert.id))}
      />

      <View style={styles.alertCard}>
        {visible.length === 0 && <Text style={styles.emptyAlert}>✅ All clear! No active alerts.</Text>}

        {visible.map((alert) => (
          <View key={alert.id} style={styles.alertRow}>
            <TouchableOpacity style={{ flex: 1 }} onPress={() => navigation.navigate(alert.screen)}>
              <Text style={styles.alertItem}>
                {alert.color} {alert.msg}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => setDismissed((prev) => [...prev, alert.id])}>
              <Text style={styles.alertDismiss}>✕</Text>
            </TouchableOpacity>
          </View>
        ))}
      </View>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    paddingHorizontal: 16,
    paddingTop: 16,
  },

  banner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Colors.primaryDark,
    borderRadius: 20,
    padding: 18,
    marginBottom: 12,
    shadowColor: Colors.primaryDark,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.22,
    shadowRadius: 10,
    elevation: 5,
  },
  connectionBanner: {
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 12,
    backgroundColor: '#EAF2FF',
    borderWidth: 1,
    borderColor: '#C8DBFF',
  },
  connectionBannerOffline: {
    backgroundColor: '#FFF1F1',
    borderColor: '#F4C7C7',
  },
  connectionBannerPartial: {
    backgroundColor: '#FFF8E8',
    borderColor: '#F2D28B',
  },
  connectionLabel: {
    fontSize: 12,
    fontWeight: '800',
    color: Colors.textPrimary,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  connectionText: {
    marginTop: 4,
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  connectionUrl: {
    marginTop: 3,
    fontSize: 11,
    color: Colors.textSecondary,
  },
  bannerLeft: {
    flex: 1,
  },
  greeting: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.6)',
    fontWeight: '600',
  },
  hospitalName: {
    fontSize: 18,
    fontWeight: '800',
    color: '#fff',
    marginTop: 2,
  },
  date: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.4)',
    marginTop: 4,
  },
  avatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: Colors.cyan,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 12,
  },
  avatarText: {
    color: '#fff',
    fontWeight: '800',
    fontSize: 16,
  },

  statsRow: {
    flexDirection: 'row',
    marginTop: 4,
  },

  quickGrid: {
    flexDirection: 'row',
    flexWrap: 'nowrap',
    marginTop: 4,
  },

  quickScroll: {
    flexDirection: 'row',
    paddingTop: 4,
    paddingBottom: 8,
    paddingRight: 4,
  },

  emptyText: {
    textAlign: 'center',
    paddingVertical: 18,
    color: Colors.textSecondary,
    fontWeight: '600',
  },

  alertCard: {
    backgroundColor: Colors.white,
    borderRadius: 14,
    padding: 14,
    ...Shadows.card,
  },
  emptyAlert: {
    color: Colors.success,
    textAlign: 'center',
    padding: 12,
    fontWeight: '600',
  },
  alertRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderColor: Colors.border,
  },
  alertItem: {
    fontSize: 13,
    color: Colors.textPrimary,
    paddingVertical: 10,
    flex: 1,
  },
  alertDismiss: {
    fontSize: 14,
    color: Colors.textSecondary,
    paddingHorizontal: 8,
    paddingVertical: 10,
  },
});

