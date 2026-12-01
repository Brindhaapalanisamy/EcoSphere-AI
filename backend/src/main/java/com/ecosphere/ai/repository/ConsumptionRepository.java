
package com.ecosphere.ai.repository;

import com.ecosphere.ai.model.ResourceConsumption;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ConsumptionRepository
        extends MongoRepository<ResourceConsumption, String> {
}
