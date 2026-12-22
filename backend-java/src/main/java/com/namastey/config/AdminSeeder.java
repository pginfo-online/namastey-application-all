package com.namastey.config;

import com.namastey.model.User;
import com.namastey.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class AdminSeeder implements CommandLineRunner {
    private static final Logger log = LoggerFactory.getLogger(AdminSeeder.class);

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.admin.seed-enabled:true}")
    private boolean seedEnabled;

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
        if (!seedEnabled) {
            return;
        }
        if (seedEmail == null || seedEmail.isBlank() || seedPassword == null || seedPassword.isBlank()) {
            log.warn("Admin seeding enabled but seed email/password is blank; skipping.");
            return;
        }
        String normalizedEmail = seedEmail.trim().toLowerCase();
        if (!userRepository.existsByEmail(normalizedEmail)) {
            User admin = new User();
            admin.setName("Namastey Admin");
            admin.setEmail(normalizedEmail);
            admin.setMobile("9999999999");
            admin.setPassword(passwordEncoder.encode(seedPassword));
            admin.setRole("admin");
            admin.setIsActive(true);
            admin.setIsMobileVerified(true);
            userRepository.save(admin);
            log.info("Seeded initial admin user: {}", normalizedEmail);
        }
    }
}

