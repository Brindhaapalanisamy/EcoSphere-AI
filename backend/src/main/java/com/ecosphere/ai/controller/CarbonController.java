
package com.ecosphere.ai.controller;

import com.ecosphere.ai.dto.CarbonRequest;
import com.ecosphere.ai.dto.CarbonResponse;
import com.ecosphere.ai.service.CarbonService;

import jakarta.validation.Valid;

import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/carbon")
public class CarbonController {

    private final CarbonService carbonService;

    public CarbonController(CarbonService carbonService) {
        this.carbonService = carbonService;
    }

    @PostMapping("/calculate")
    public CarbonResponse calculate(
        @Valid @RequestBody CarbonRequest request
    ) {
        return carbonService.calculate(request);
    }
}
