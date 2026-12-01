
package com.ecosphere.ai.config;

import jakarta.servlet.Filter;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.ServletRequest;
import jakarta.servlet.ServletResponse;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;

import java.io.IOException;

@Configuration
public class CorsFilterConfig {

    @Bean
    @Order(Ordered.HIGHEST_PRECEDENCE)
    public Filter corsFilter() {
        return (request, response, chain) -> {

            HttpServletRequest httpRequest =
                    (HttpServletRequest) request;

            HttpServletResponse httpResponse =
                    (HttpServletResponse) response;

            String origin = httpRequest.getHeader("Origin");

            if ("http://localhost:5173".equals(origin)
                    || "http://127.0.0.1:5173".equals(origin)) {

                httpResponse.setHeader(
                        "Access-Control-Allow-Origin", origin);

                httpResponse.setHeader(
                        "Access-Control-Allow-Methods",
                        "GET, POST, PUT, DELETE, OPTIONS");

                httpResponse.setHeader(
                        "Access-Control-Allow-Headers",
                        "Content-Type, Accept");

                httpResponse.setHeader(
                        "Access-Control-Max-Age", "3600");

                httpResponse.setHeader("Vary", "Origin");
            }

            if ("OPTIONS".equalsIgnoreCase(httpRequest.getMethod())) {
                httpResponse.setStatus(
                        HttpServletResponse.SC_NO_CONTENT);
                return;
            }

            chain.doFilter(request, response);
        };
    }
}
