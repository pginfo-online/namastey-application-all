package com.namastey.repository;

import com.namastey.model.User;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.Optional;

public interface UserRepository extends MongoRepository<User, String> {
    Optional<User> findByEmail(String email);
    Optional<User> findFirstByMobile(String mobile);
    boolean existsByEmail(String email);
    long countByRole(String role);
}

