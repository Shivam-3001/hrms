package com.hrms.hrms_api.service;

import com.hrms.hrms_api.dto.DashboardSummaryResponse;
import com.hrms.hrms_api.repository.AttendanceRepository;
import com.hrms.hrms_api.repository.EmployeeRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DashboardService {

    private final EmployeeRepository employeeRepository;
    private final AttendanceRepository attendanceRepository;

    public DashboardService(EmployeeRepository employeeRepository, AttendanceRepository attendanceRepository) {
        this.employeeRepository = employeeRepository;
        this.attendanceRepository = attendanceRepository;
    }

    @Transactional(readOnly = true)
    public DashboardSummaryResponse getSummary() {
        DashboardSummaryResponse summary = new DashboardSummaryResponse();
        summary.setTotalEmployees(employeeRepository.count());
        summary.setTotalAttendanceRecords(attendanceRepository.count());
        return summary;
    }
}
