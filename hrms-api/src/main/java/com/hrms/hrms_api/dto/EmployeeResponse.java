package com.hrms.hrms_api.dto;

import com.hrms.hrms_api.entity.Employee;

public class EmployeeResponse {

    private Long id;
    private String employeeId;
    private String fullName;
    private String email;
    private String department;
    private Long totalPresentDays;

    public static EmployeeResponse from(Employee e) {
        EmployeeResponse r = new EmployeeResponse();
        r.setId(e.getId());
        r.setEmployeeId(e.getEmployeeId());
        r.setFullName(e.getFullName());
        r.setEmail(e.getEmail());
        r.setDepartment(e.getDepartment());
        return r;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getEmployeeId() { return employeeId; }
    public void setEmployeeId(String employeeId) { this.employeeId = employeeId; }
    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getDepartment() { return department; }
    public void setDepartment(String department) { this.department = department; }
    public Long getTotalPresentDays() { return totalPresentDays; }
    public void setTotalPresentDays(Long totalPresentDays) { this.totalPresentDays = totalPresentDays; }
}
