package com.namastey.repository;

import com.namastey.model.Artist;
import org.bson.types.ObjectId;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.Optional;

public interface ArtistRepository extends MongoRepository<Artist, String> {
    Optional<Artist> findByUserId(ObjectId userId);
    long countByApprovalStatus(String approvalStatus);
}

