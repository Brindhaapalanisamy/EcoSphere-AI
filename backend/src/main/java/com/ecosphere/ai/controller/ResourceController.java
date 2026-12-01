
package com.ecosphere.ai.controller;

import com.ecosphere.ai.model.ResourceConsumption;
import com.ecosphere.ai.repository.ConsumptionRepository;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/resources")
public class ResourceController {

    private final ConsumptionRepository repository;

    public ResourceController(ConsumptionRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    public List<ResourceConsumption> getAllResources() {
        return repository.findAll();
    }

    @PostMapping
    public ResourceConsumption addResource(
            @RequestBody ResourceConsumption resource) {
        return repository.save(resource);
    }

    @DeleteMapping("/{id}")
    public void deleteResource(@PathVariable String id) {
        repository.deleteById(id);
    }
}
