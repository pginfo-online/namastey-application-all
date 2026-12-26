package com.namastey.service;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.FindAndModifyOptions;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.data.mongodb.core.query.Update;
import org.springframework.stereotype.Service;

import java.util.function.Predicate;

/**
 * Generates collision-free sequential codes backed by MongoDB atomic counters.
 */
@Service
public class SequenceGeneratorService {
    private final MongoTemplate mongoTemplate;

    public SequenceGeneratorService(MongoTemplate mongoTemplate) {
        this.mongoTemplate = mongoTemplate;
    }

    public String nextCode(String sequenceName, String prefix, long existingCount, Predicate<String> existsCheck) {
        long seq = incrementAndGet(sequenceName);
        if (seq <= existingCount) {
            bumpToAtLeast(sequenceName, existingCount);
            seq = incrementAndGet(sequenceName);
        }
        String code = String.format("%s-%06d", prefix, seq);
        int guard = 0;
        while (existsCheck.test(code) && guard < 20) {
            seq = incrementAndGet(sequenceName);
            code = String.format("%s-%06d", prefix, seq);
            guard++;
        }
        return code;
    }

    private long incrementAndGet(String sequenceName) {
        DatabaseSequence counter = mongoTemplate.findAndModify(
            new Query(Criteria.where("_id").is(sequenceName)),
            new Update().inc("seq", 1L),
            FindAndModifyOptions.options().returnNew(true).upsert(true),
            DatabaseSequence.class
        );
        return counter != null ? counter.getSeq() : 1L;
    }

    private long bumpToAtLeast(String sequenceName, long minValue) {
        DatabaseSequence counter = mongoTemplate.findAndModify(
            new Query(Criteria.where("_id").is(sequenceName)),
            new Update().max("seq", minValue),
            FindAndModifyOptions.options().returnNew(true).upsert(true),
            DatabaseSequence.class
        );
        return counter != null ? counter.getSeq() : minValue;
    }

    @Document(collection = "counters")
    public static class DatabaseSequence {
        @Id
        private String id;
        private long seq;

        public String getId() { return id; }
        public void setId(String id) { this.id = id; }
        public long getSeq() { return seq; }
        public void setSeq(long seq) { this.seq = seq; }
    }
}
