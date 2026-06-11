package com.medicore.hms.controller;

 
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.medicore.hms.entity.HousekeepingTask;
import com.medicore.hms.entity.MaintenanceRequest;
import com.medicore.hms.repository.HousekeepingTaskRepository;
import com.medicore.hms.repository.MaintenanceRequestRepository;

@RestController
@RequestMapping("/api/housekeeping")
public class HousekeepingController {

    private final HousekeepingTaskRepository taskRepository;
    private final MaintenanceRequestRepository maintenanceRepository;

    public HousekeepingController(
            HousekeepingTaskRepository taskRepository,
            MaintenanceRequestRepository maintenanceRepository
    ) {
        this.taskRepository = taskRepository;
        this.maintenanceRepository = maintenanceRepository;
    }

    /* ================= HOUSEKEEPING TASKS ================= */

    @PostMapping("/tasks")
    public ResponseEntity<?> assignTask(@RequestBody HousekeepingTask request) {
        try {
            boolean structuredAssignment =
                    !isBlank(request.taskType) ||
                    !isBlank(request.taskTitle) ||
                    !isBlank(request.assignedStaffName) ||
                    !isBlank(request.assignedStaffId) ||
                    !isBlank(request.department) ||
                    !isBlank(request.workArea);

            String taskType = firstNonBlank(request.taskType, inferTaskType(request.staff));
            String taskTitle = firstNonBlank(request.taskTitle, request.zone, taskType);
            String department = firstNonBlank(request.department, inferDepartment(taskType));
            String workArea = firstNonBlank(request.workArea, request.zone, taskTitle);
            String staffName = firstNonBlank(request.assignedStaffName, request.staff);
            String staffMobile = firstNonBlank(request.assignedStaffMobile);
            String staffId = firstNonBlank(request.assignedStaffId);
            String notes = firstNonBlank(request.notes);

            if (structuredAssignment) {
                if (isBlank(taskType)) {
                    return badRequest("Task type is required.");
                }

                if (isBlank(staffName)) {
                    return badRequest("Assigned staff is required.");
                }
            } else {
                if (isBlank(request.zone)) {
                    return badRequest("Zone is required.");
                }

                if (isBlank(request.staff)) {
                    return badRequest("Staff is required.");
                }
            }

            String status = isBlank(request.status) ? "Pending" : request.status.trim();

            HousekeepingTask task = structuredAssignment
                    ? new HousekeepingTask()
                    : taskRepository.findByZoneIgnoreCase(request.zone.trim())
                            .orElseGet(HousekeepingTask::new);

            task.zone = firstNonBlank(workArea, request.zone, taskTitle);
            task.staff = firstNonBlank(staffName, request.staff);
            task.taskType = taskType;
            task.taskTitle = taskTitle;
            task.department = department;
            task.assignedStaffId = staffId;
            task.assignedStaffName = staffName;
            task.assignedStaffMobile = staffMobile;
            task.workArea = workArea;
            task.notes = notes;
            task.status = status;
            task.progress = calculateProgress(status);

            HousekeepingTask savedTask = taskRepository.save(task);

            return ResponseEntity.status(HttpStatus.CREATED).body(savedTask);
        } catch (Exception exception) {
            return serverError("Something went wrong while assigning housekeeping task.");
        }
    }

    @GetMapping("/tasks")
    public ResponseEntity<List<HousekeepingTask>> getAllTasks() {
        return ResponseEntity.ok(taskRepository.findAllByOrderByCreatedAtDesc());
    }

    @GetMapping("/tasks/{id}")
    public ResponseEntity<?> getTaskById(@PathVariable Long id) {
        return taskRepository.findById(id)
                .<ResponseEntity<?>>map(ResponseEntity::ok)
                .orElseGet(() -> badRequest("Housekeeping task not found."));
    }

    @PutMapping("/tasks/{id}/status")
    public ResponseEntity<?> updateTaskStatus(
            @PathVariable Long id,
            @RequestBody Map<String, String> body
    ) {
        try {
            String status = body.get("status");

            if (isBlank(status)) {
                return badRequest("Status is required.");
            }

            return taskRepository.findById(id)
                    .<ResponseEntity<?>>map(task -> {
                        task.status = status.trim();
                        task.progress = calculateProgress(status);
                        return ResponseEntity.ok(taskRepository.save(task));
                    })
                    .orElseGet(() -> badRequest("Housekeeping task not found."));
        } catch (Exception exception) {
            return serverError("Something went wrong while updating task status.");
        }
    }

    @PutMapping("/tasks/{id}/cycle-status")
    public ResponseEntity<?> cycleTaskStatus(@PathVariable Long id) {
        try {
            return taskRepository.findById(id)
                    .<ResponseEntity<?>>map(task -> {
                        String nextStatus = getNextTaskStatus(task.status);
                        task.status = nextStatus;
                        task.progress = calculateProgress(nextStatus);
                        return ResponseEntity.ok(taskRepository.save(task));
                    })
                    .orElseGet(() -> badRequest("Housekeeping task not found."));
        } catch (Exception exception) {
            return serverError("Something went wrong while cycling task status.");
        }
    }

    @DeleteMapping("/tasks/{id}")
    public ResponseEntity<?> deleteTask(@PathVariable Long id) {
        if (!taskRepository.existsById(id)) {
            return badRequest("Housekeeping task not found.");
        }

        taskRepository.deleteById(id);

        Map<String, String> response = new LinkedHashMap<>();
        response.put("message", "Housekeeping task deleted successfully.");
        return ResponseEntity.ok(response);
    }

    @GetMapping("/summary")
    public ResponseEntity<Map<String, Long>> getSummary() {
        long cleaned = taskRepository.countByStatusIgnoreCase("Cleaned");
        long completed = taskRepository.countByStatusIgnoreCase("Completed");

        Map<String, Long> response = new LinkedHashMap<>();
        response.put("cleaned", cleaned + completed);
        response.put("completed", cleaned + completed);
        response.put("inProgress", taskRepository.countByStatusIgnoreCase("In Progress"));
        response.put("pending", taskRepository.countByStatusIgnoreCase("Pending"));
        response.put("total", taskRepository.count());
        return ResponseEntity.ok(response);
    }

    /* ================= MAINTENANCE REQUESTS ================= */

    @PostMapping("/maintenance")
    public ResponseEntity<?> logMaintenance(@RequestBody MaintenanceRequest request) {
        try {
            if (isBlank(request.msg)) {
                return badRequest("Maintenance message is required.");
            }

            MaintenanceRequest item = new MaintenanceRequest();
            item.icon = isBlank(request.icon) ? "🔧" : request.icon.trim();
            item.msg = request.msg.trim();
            item.status = isBlank(request.status) ? "Pending" : request.status.trim();

            MaintenanceRequest saved = maintenanceRepository.save(item);

            return ResponseEntity.status(HttpStatus.CREATED).body(saved);
        } catch (Exception exception) {
            return serverError("Something went wrong while logging maintenance request.");
        }
    }

    @GetMapping("/maintenance")
    public ResponseEntity<List<MaintenanceRequest>> getMaintenanceRequests() {
        return ResponseEntity.ok(maintenanceRepository.findAllByOrderByCreatedAtDesc());
    }

    @PutMapping("/maintenance/{id}/status")
    public ResponseEntity<?> updateMaintenanceStatus(
            @PathVariable Long id,
            @RequestBody Map<String, String> body
    ) {
        try {
            String status = body.get("status");

            if (isBlank(status)) {
                return badRequest("Status is required.");
            }

            return maintenanceRepository.findById(id)
                    .<ResponseEntity<?>>map(item -> {
                        item.status = status.trim();
                        return ResponseEntity.ok(maintenanceRepository.save(item));
                    })
                    .orElseGet(() -> badRequest("Maintenance request not found."));
        } catch (Exception exception) {
            return serverError("Something went wrong while updating maintenance status.");
        }
    }

    @PutMapping("/maintenance/{id}/cycle-status")
    public ResponseEntity<?> cycleMaintenanceStatus(@PathVariable Long id) {
        try {
            return maintenanceRepository.findById(id)
                    .<ResponseEntity<?>>map(item -> {
                        item.status = getNextMaintenanceStatus(item.status);
                        return ResponseEntity.ok(maintenanceRepository.save(item));
                    })
                    .orElseGet(() -> badRequest("Maintenance request not found."));
        } catch (Exception exception) {
            return serverError("Something went wrong while cycling maintenance status.");
        }
    }

    @DeleteMapping("/maintenance/{id}")
    public ResponseEntity<?> deleteMaintenance(@PathVariable Long id) {
        if (!maintenanceRepository.existsById(id)) {
            return badRequest("Maintenance request not found.");
        }

        maintenanceRepository.deleteById(id);

        Map<String, String> response = new LinkedHashMap<>();
        response.put("message", "Maintenance request deleted successfully.");
        return ResponseEntity.ok(response);
    }

    /* ================= HELPERS ================= */

    private Integer calculateProgress(String status) {
        if ("Cleaned".equalsIgnoreCase(status) || "Completed".equalsIgnoreCase(status)) {
            return 100;
        }

        if ("In Progress".equalsIgnoreCase(status)) {
            return 50;
        }

        return 0;
    }

    private String getNextTaskStatus(String currentStatus) {
        if ("Pending".equalsIgnoreCase(currentStatus)) {
            return "In Progress";
        }

        if ("In Progress".equalsIgnoreCase(currentStatus)) {
            return "Completed";
        }

        if ("Cleaned".equalsIgnoreCase(currentStatus) || "Completed".equalsIgnoreCase(currentStatus)) {
            return "Completed";
        }

        return "Pending";
    }

    private String inferTaskType(String staffLabel) {
        if (isBlank(staffLabel)) {
            return null;
        }

        String normalized = staffLabel.trim().toLowerCase();
        if (normalized.contains("nurse")) {
            return "Nurse";
        }
        if (normalized.contains("clean")) {
            return "Cleaning";
        }
        if (normalized.contains("security")) {
            return "Security";
        }
        return null;
    }

    private String inferDepartment(String taskType) {
        if (isBlank(taskType)) {
            return null;
        }

        if ("Nurse".equalsIgnoreCase(taskType)) {
            return "Nursing";
        }
        if ("Cleaning".equalsIgnoreCase(taskType)) {
            return "Housekeeping";
        }
        if ("Security".equalsIgnoreCase(taskType)) {
            return "Security";
        }
        return taskType.trim();
    }

    private String firstNonBlank(String... values) {
        if (values == null) {
            return null;
        }

        for (String value : values) {
            if (!isBlank(value)) {
                return value.trim();
            }
        }

        return null;
    }

    private String getNextMaintenanceStatus(String currentStatus) {
        if ("Pending".equalsIgnoreCase(currentStatus)) {
            return "In Progress";
        }

        if ("In Progress".equalsIgnoreCase(currentStatus)) {
            return "Fixed";
        }

        if ("Fixed".equalsIgnoreCase(currentStatus)) {
            return "Fixed";
        }

        return "Pending";
    }

    private boolean isBlank(String value) {
        return value == null || value.trim().isEmpty();
    }

    private ResponseEntity<Map<String, String>> badRequest(String message) {
        Map<String, String> error = new LinkedHashMap<>();
        error.put("message", message);
        return ResponseEntity.badRequest().body(error);
    }

    private ResponseEntity<Map<String, String>> serverError(String message) {
        Map<String, String> error = new LinkedHashMap<>();
        error.put("message", message);
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
    }
}
