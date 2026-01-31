package com.hrms.hrms_api.repository;

import com.hrms.hrms_api.entity.Attendance;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface AttendanceRepository extends JpaRepository<Attendance, Long> {

    List<Attendance> findByEmployeeIdOrderByDateDesc(Long employeeId);
    List<Attendance> findByEmployeeIdAndDateBetweenOrderByDateDesc(Long employeeId, LocalDate from, LocalDate to);
    Optional<Attendance> findByEmployeeIdAndDate(Long employeeId, LocalDate date);
    boolean existsByEmployeeIdAndDate(Long employeeId, LocalDate date);

    @Query("SELECT a.employee.id, COUNT(a) FROM Attendance a WHERE a.status = :status GROUP BY a.employee.id")
    List<Object[]> countByStatusGroupByEmployeeId(@Param("status") Attendance.AttendanceStatus status);
}
