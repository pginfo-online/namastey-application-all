package com.namastey.config;

import com.namastey.model.User;
import com.namastey.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class AdminSeeder implements CommandLineRunner {
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.admin.seed-email:admin@namastey.com}")
    private String seedEmail;

    @Value("${app.admin.seed-password:Admin@123}")
    private String seedPassword;

    public AdminSeeder(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        if (!userRepository.existsByEmail(seedEmail)) {
            User admin = new User();
            admin.setName("Namastey Admin");
            admin.setEmail(seedEmail);
            admin.setMobile("9999999999");
            admin.setPassword(passwordEncoder.encode(seedPassword));
            admin.setRole("admin");
            admin.setIsActive(true);
            userRepository.save(admin);
        }
    }
}

