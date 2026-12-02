
package com.ecosphere.ai.controller;

import com.ecosphere.ai.dto.RecommendationResponse;
import com.ecosphere.ai.service.RecommendationService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/recommendations")
public class RecommendationController {

    private final RecommendationService recommendationService;

    public RecommendationController(
            RecommendationService recommendationService) {
        this.recommendationService = recommendationService;
    }

    @GetMapping("/analyze")
    public RecommendationResponse analyze() {
        return recommendationService.analyze();
    }
}
