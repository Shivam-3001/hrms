package com.hrms.hrms_api.service;

import com.hrms.hrms_api.dto.EmployeeRequest;
import com.hrms.hrms_api.dto.EmployeeResponse;
import com.hrms.hrms_api.entity.Attendance;
import com.hrms.hrms_api.entity.Employee;
import com.hrms.hrms_api.repository.AttendanceRepository;
import com.hrms.hrms_api.repository.EmployeeRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class EmployeeService {

    private final EmployeeRepository employeeRepository;
    private final AttendanceRepository attendanceRepository;

    public EmployeeService(EmployeeRepository employeeRepository, AttendanceRepository attendanceRepository) {
        this.employeeRepository = employeeRepository;
        this.attendanceRepository = attendanceRepository;
    }

    @Transactional(readOnly = true)
    public List<EmployeeResponse> findAll(boolean withSummary) {
        List<EmployeeResponse> list = employeeRepository.findAll().stream()
                .map(EmployeeResponse::from)
                .collect(Collectors.toList());
        if (withSummary) {
            List<Object[]> counts = attendanceRepository.countByStatusGroupByEmployeeId(Attendance.AttendanceStatus.PRESENT);
            Map<Long, Long> presentByEmployeeId = counts.stream()
                    .collect(Collectors.toMap(row -> (Long) row[0], row -> (Long) row[1]));
            list.forEach(r -> r.setTotalPresentDays(presentByEmployeeId.getOrDefault(r.getId(), 0L)));
        }
        return list;
    }

    @Transactional(readOnly = true)
    public EmployeeResponse findById(Long id) {
        Employee employee = employeeRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Employee not found with id: " + id));
        return EmployeeResponse.from(employee);
    }

    @Transactional
    public EmployeeResponse create(EmployeeRequest request) {
        if (employeeRepository.existsByEmployeeId(request.getEmployeeId())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Employee ID already exists: " + request.getEmployeeId());
        }
        if (employeeRepository.existsByEmail(request.getEmail())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email already registered: " + request.getEmail());
        }
        Employee employee = new Employee(
                request.getEmployeeId(),
                request.getFullName(),
                request.getEmail(),
                request.getDepartment()
        );
        employee = employeeRepository.save(employee);
        return EmployeeResponse.from(employee);
    }

    @Transactional
    public void deleteById(Long id) {
        if (!employeeRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Employee not found with id: " + id);
        }
        employeeRepository.deleteById(id);
    }
}
