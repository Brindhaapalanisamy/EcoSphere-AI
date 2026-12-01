
package com.ecosphere.ai.controller;

import com.ecosphere.ai.dto.PredictionRequest;
import com.ecosphere.ai.dto.PredictionResponse;
import com.ecosphere.ai.service.PredictionService;

import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/predictions")
public class PredictionController {

    private final PredictionService predictionService;

    public PredictionController(PredictionService predictionService) {
        this.predictionService = predictionService;
    }

    @PostMapping("/analyze")
    public PredictionResponse analyze(
            @RequestBody PredictionRequest request) {

        return predictionService.predict(request);
    }
}
