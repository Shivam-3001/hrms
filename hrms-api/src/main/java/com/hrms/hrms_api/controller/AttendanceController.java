package com.hrms.hrms_api.controller;

import com.hrms.hrms_api.dto.AttendanceRequest;
import com.hrms.hrms_api.dto.AttendanceResponse;
import com.hrms.hrms_api.service.AttendanceService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/employees/{employeeId}/attendance")
public class AttendanceController {

    private final AttendanceService attendanceService;

    public AttendanceController(AttendanceService attendanceService) {
        this.attendanceService = attendanceService;
    }

    @GetMapping
    public ResponseEntity<List<AttendanceResponse>> getByEmployee(
            @PathVariable Long employeeId,
            @RequestParam(required = false) LocalDate fromDate,
            @RequestParam(required = false) LocalDate toDate) {
        return ResponseEntity.ok(attendanceService.findByEmployeeId(employeeId, fromDate, toDate));
    }

    @PostMapping
    public ResponseEntity<AttendanceResponse> markAttendance(
            @PathVariable Long employeeId,
            @Valid @RequestBody AttendanceRequest request) {
        AttendanceResponse created = attendanceService.markAttendance(employeeId, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }
}
