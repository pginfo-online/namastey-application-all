package com.namastey.repository;

import com.namastey.model.OtpVerification;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.Optional;

public interface OtpVerificationRepository extends MongoRepository<OtpVerification, String> {
    Optional<OtpVerification> findTopByMobileOrderByCreatedAtDesc(String mobile);
    Optional<OtpVerification> findTopByMobileAndPurposeOrderByCreatedAtDesc(String mobile, String purpose);
}

