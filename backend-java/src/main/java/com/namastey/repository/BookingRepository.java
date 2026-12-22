package com.namastey.repository;

import com.namastey.model.Booking;
import org.bson.types.ObjectId;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface BookingRepository extends MongoRepository<Booking, String> {
    List<Booking> findByUserIdOrderByCreatedAtDesc(ObjectId userId);
    boolean existsByBookingId(String bookingId);
}

