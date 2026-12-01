
package com.ecosphere.ai.repository;

import com.ecosphere.ai.model.OrganizationSettings;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface SettingsRepository
        extends MongoRepository<OrganizationSettings, String> {
}
