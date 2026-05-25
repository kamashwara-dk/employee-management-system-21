package com.ems.controller;

import com.ems.config.JwtUtil;
import com.ems.dto.AuthRequest;
import com.ems.dto.AuthResponse;
import com.ems.model.Employee;
import com.ems.model.Role;
import com.ems.repository.EmployeeRepository;
import com.ems.service.EmployeeService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private JwtUtil jwtUtil;

    @Autowired
    private UserDetailsService userDetailsService;

    @Autowired
    private EmployeeService employeeService;

    @Autowired
    private EmployeeRepository employeeRepository;

    @PostMapping("/signup")
    public ResponseEntity<?> registerUser(@RequestBody Employee employee) {
        if (employeeRepository.existsByEmail(employee.getEmail())) {
            return ResponseEntity.badRequest().body("Error: Email is already in use!");
        }
        
        // If no role is provided, default to EMPLOYEE
        if(employee.getRole() == null) {
            employee.setRole(Role.ROLE_EMPLOYEE);
        }
        
        employeeService.saveEmployee(employee);
        return ResponseEntity.ok("User registered successfully");
    }

    @PostMapping("/login")
    // Removed "throws Exception" from the method signature
    public ResponseEntity<?> createAuthenticationToken(@RequestBody AuthRequest authRequest) {
        try {
            authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(authRequest.getEmail(), authRequest.getPassword())
            );
        } catch (BadCredentialsException e) {
            // FIXED: Return a proper 401 Unauthorized instead of crashing with a 500 Server Error
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Error: Incorrect username or password");
        }

        final UserDetails userDetails = userDetailsService.loadUserByUsername(authRequest.getEmail());
        final String jwt = jwtUtil.generateToken(userDetails);
        
        // FIXED: Safely unwrap the Optional. This prevents a potential NullPointerException/NoSuchElementException
        Employee emp = employeeRepository.findByEmail(authRequest.getEmail())
                .orElseThrow(() -> new RuntimeException("User not found in database"));

        return ResponseEntity.ok(new AuthResponse(jwt, userDetails.getUsername(), emp.getRole().name()));
    }
}