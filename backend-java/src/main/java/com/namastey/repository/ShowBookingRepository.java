package com.namastey.repository;

import com.namastey.model.ShowBooking;
import org.bson.types.ObjectId;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface ShowBookingRepository extends MongoRepository<ShowBooking, String> {
    List<ShowBooking> findByUserIdOrderByCreatedAtDesc(ObjectId userId);
    List<ShowBooking> findByArtistIdOrderByCreatedAtDesc(String artistId);
    List<ShowBooking> findByArtistNameIgnoreCaseOrderByCreatedAtDesc(String artistName);
    boolean existsByBookingCode(String bookingCode);
}

