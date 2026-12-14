package com.moviebooking.service;

import com.moviebooking.dto.request.LoginRequest;
import com.moviebooking.dto.request.RegisterRequest;
import com.moviebooking.dto.response.UserResponse;
import com.moviebooking.entity.Role;
import com.moviebooking.entity.User;
import com.moviebooking.exception.DuplicateResourceException;
import com.moviebooking.repository.UserRepository;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.context.SecurityContextRepository;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock
    private UserRepository userRepository;
    @Mock
    private PasswordEncoder passwordEncoder;
    @Mock
    private AuthenticationManager authenticationManager;
    @Mock
    private SecurityContextRepository securityContextRepository;

    @InjectMocks
    private AuthService authService;

    @Test
    void register_Success_EncodesPasswordAndCreatesCustomer() {
        RegisterRequest req = new RegisterRequest(
                "Aarav Sharma",
                "aarav@example.com",
                "9876543210",
                "Secret@123",
                "Secret@123"
        );

        when(userRepository.existsByEmailIgnoreCase("aarav@example.com")).thenReturn(false);
        when(passwordEncoder.encode("Secret@123")).thenReturn("$2a$10$hashedPassword");
        when(userRepository.save(any(User.class))).thenAnswer(inv -> {
            User u = inv.getArgument(0);
            u.setId(1L);
            return u;
        });

        UserResponse res = authService.register(req);

        assertNotNull(res);
        assertEquals(1L, res.id());
        assertEquals("aarav@example.com", res.email());
        assertEquals(Role.CUSTOMER, res.role());
        verify(passwordEncoder).encode("Secret@123");
        verify(userRepository).save(any(User.class));
    }

    @Test
    void register_DuplicateEmail_ThrowsDuplicateResourceException() {
        RegisterRequest req = new RegisterRequest(
                "Aarav Sharma",
                "existing@example.com",
                "9876543210",
                "Secret@123",
                "Secret@123"
        );

        when(userRepository.existsByEmailIgnoreCase("existing@example.com")).thenReturn(true);

        assertThrows(DuplicateResourceException.class, () -> authService.register(req));
        verify(userRepository, never()).save(any());
    }

    @Test
    void login_Success_AuthenticatesAndSavesSession() {
        LoginRequest req = new LoginRequest("aarav@example.com", "Secret@123");
        HttpServletRequest httpReq = mock(HttpServletRequest.class);
        HttpServletResponse httpRes = mock(HttpServletResponse.class);
        Authentication auth = mock(Authentication.class);

        User user = new User();
        user.setId(1L);
        user.setFullName("Aarav Sharma");
        user.setEmail("aarav@example.com");
        user.setPhoneNumber("9876543210");
        user.setRole(Role.CUSTOMER);

        when(authenticationManager.authenticate(any(UsernamePasswordAuthenticationToken.class))).thenReturn(auth);
        when(userRepository.findByEmailIgnoreCase("aarav@example.com")).thenReturn(Optional.of(user));

        UserResponse res = authService.login(req, httpReq, httpRes);

        assertEquals("aarav@example.com", res.email());
        verify(securityContextRepository).saveContext(any(), eq(httpReq), eq(httpRes));
    }

    @Test
    void login_InvalidPassword_ThrowsBadCredentials() {
        LoginRequest req = new LoginRequest("aarav@example.com", "WrongPass");
        HttpServletRequest httpReq = mock(HttpServletRequest.class);
        HttpServletResponse httpRes = mock(HttpServletResponse.class);

        when(authenticationManager.authenticate(any())).thenThrow(new BadCredentialsException("Bad credentials"));

        assertThrows(BadCredentialsException.class, () -> authService.login(req, httpReq, httpRes));
    }
}
