package com.ems.controller;

import com.ems.model.LeaveRequest;
import com.ems.repository.LeaveRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/leaves")
public class LeaveController {

    @Autowired
    private LeaveRepository leaveRepository;

    // Employees can apply for leave
    @PostMapping
    public ResponseEntity<LeaveRequest> applyForLeave(@RequestBody LeaveRequest leaveRequest) {
        return ResponseEntity.ok(leaveRepository.save(leaveRequest));
    }

    // HR and Managers can view all leaves
    @PreAuthorize("hasAnyRole('HR', 'MANAGER', 'ADMIN')")
    @GetMapping
    public ResponseEntity<List<LeaveRequest>> getAllLeaves() {
        return ResponseEntity.ok(leaveRepository.findAll());
    }
}