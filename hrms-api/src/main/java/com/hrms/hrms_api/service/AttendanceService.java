package com.hrms.hrms_api.service;

import com.hrms.hrms_api.dto.AttendanceRequest;
import com.hrms.hrms_api.dto.AttendanceResponse;
import com.hrms.hrms_api.entity.Attendance;
import com.hrms.hrms_api.entity.Employee;
import com.hrms.hrms_api.repository.AttendanceRepository;
import com.hrms.hrms_api.repository.EmployeeRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class AttendanceService {

    private final AttendanceRepository attendanceRepository;
    private final EmployeeRepository employeeRepository;

    public AttendanceService(AttendanceRepository attendanceRepository, EmployeeRepository employeeRepository) {
        this.attendanceRepository = attendanceRepository;
        this.employeeRepository = employeeRepository;
    }

    @Transactional(readOnly = true)
    public List<AttendanceResponse> findByEmployeeId(Long employeeId, LocalDate fromDate, LocalDate toDate) {
        if (!employeeRepository.existsById(employeeId)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Employee not found with id: " + employeeId);
        }
        List<Attendance> list;
        if (fromDate != null && toDate != null) {
            list = attendanceRepository.findByEmployeeIdAndDateBetweenOrderByDateDesc(employeeId, fromDate, toDate);
        } else {
            list = attendanceRepository.findByEmployeeIdOrderByDateDesc(employeeId);
        }
        return list.stream()
                .map(AttendanceResponse::from)
                .collect(Collectors.toList());
    }

    @Transactional
    public AttendanceResponse markAttendance(Long employeeId, AttendanceRequest request) {
        Employee employee = employeeRepository.findById(employeeId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Employee not found with id: " + employeeId));

        Attendance.AttendanceStatus status;
        try {
            status = Attendance.AttendanceStatus.valueOf(request.getStatus().toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid status. Use PRESENT or ABSENT.");
        }

        if (attendanceRepository.existsByEmployeeIdAndDate(employeeId, request.getDate())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Attendance already marked for this employee on " + request.getDate());
        }

        Attendance attendance = new Attendance(employee, request.getDate(), status);
        attendance = attendanceRepository.save(attendance);
        return AttendanceResponse.from(attendance);
    }
}
