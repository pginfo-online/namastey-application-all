package com.namastey;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.data.mongodb.config.EnableMongoAuditing;

@SpringBootApplication
@EnableMongoAuditing
public class NamasteyApplication {
    public static void main(String[] args) {
        SpringApplication.run(NamasteyApplication.class, args);

       
    }
}

