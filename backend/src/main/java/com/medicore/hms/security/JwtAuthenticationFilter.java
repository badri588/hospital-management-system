package com.medicore.hms.security;

import java.io.IOException;
import java.util.Collections;
import java.util.Enumeration;
import java.util.List;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletRequestWrapper;
import jakarta.servlet.http.HttpServletResponse;

import org.springframework.http.MediaType;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import com.fasterxml.jackson.databind.ObjectMapper;

@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtTokenService tokenService;
    private final ObjectMapper objectMapper;

    public JwtAuthenticationFilter(JwtTokenService tokenService, ObjectMapper objectMapper) {
        this.tokenService = tokenService;
        this.objectMapper = objectMapper;
    }

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        String path = request.getRequestURI();
        return path != null && path.startsWith("/api/auth/");
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain) throws ServletException, IOException {
        String authorization = request.getHeader("Authorization");

        if (authorization == null || !authorization.startsWith("Bearer ")) {
            writeUnauthorized(response, "Authentication token is required.");
            return;
        }

        String token = authorization.substring(7).trim();
        JwtTokenService.TokenDetails details = tokenService.validateToken(token);

        if (details == null) {
            writeUnauthorized(response, "Invalid or expired authentication token.");
            return;
        }

        HttpServletRequest wrappedRequest = new AccountAwareRequest(request, details.accountKey());

        UsernamePasswordAuthenticationToken authentication =
                new UsernamePasswordAuthenticationToken(details.accountKey(), null, List.of());
        authentication.setDetails(new WebAuthenticationDetailsSource().buildDetails(wrappedRequest));
        SecurityContextHolder.getContext().setAuthentication(authentication);

        try {
            filterChain.doFilter(wrappedRequest, response);
        } finally {
            SecurityContextHolder.clearContext();
        }
    }

    private void writeUnauthorized(HttpServletResponse response, String message) throws IOException {
        response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        objectMapper.writeValue(response.getWriter(), Collections.singletonMap("message", message));
    }

    private static class AccountAwareRequest extends HttpServletRequestWrapper {
        private final String accountKey;

        AccountAwareRequest(HttpServletRequest request, String accountKey) {
            super(request);
            this.accountKey = accountKey;
        }

        @Override
        public String getHeader(String name) {
            if ("X-Hospital-Account".equalsIgnoreCase(name)) {
                return accountKey;
            }
            return super.getHeader(name);
        }

        @Override
        public Enumeration<String> getHeaders(String name) {
            if ("X-Hospital-Account".equalsIgnoreCase(name)) {
                return Collections.enumeration(List.of(accountKey));
            }
            return super.getHeaders(name);
        }

        @Override
        public Enumeration<String> getHeaderNames() {
            return super.getHeaderNames();
        }
    }
}
