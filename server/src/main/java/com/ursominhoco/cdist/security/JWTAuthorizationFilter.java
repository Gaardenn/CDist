package com.ursominhoco.cdist.security;

import com.auth0.jwt.JWT;
import com.auth0.jwt.algorithms.Algorithm;
import com.auth0.jwt.exceptions.JWTVerificationException;
import com.ursominhoco.cdist.entity.Usuario;
import com.ursominhoco.cdist.service.AuthService;
import com.ursominhoco.cdist.service.JwtService;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.web.authentication.www.BasicAuthenticationFilter;

import java.io.IOException;

public class JWTAuthorizationFilter extends BasicAuthenticationFilter {
    private final AuthService authService;
    private final JwtService jwtService;

    public JWTAuthorizationFilter(AuthenticationManager gerenciadorAutenticacao, AuthService authService, JwtService jwtService) {
        super(gerenciadorAutenticacao);
        this.authService = authService;
        this.jwtService = jwtService;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain) throws
            IOException, ServletException {
        String cabecalho = request.getHeader(SecurityConstants.HEADER_STRING);
        if (cabecalho == null || !cabecalho.startsWith(SecurityConstants.TOKEN_PREFIX)) {
            chain.doFilter(request, response);
            return;
        }
        UsernamePasswordAuthenticationToken tokenAutenticacao = getAutenticacao(request);
        SecurityContextHolder.getContext().setAuthentication(tokenAutenticacao);
        chain.doFilter(request, response);
    }

    private UsernamePasswordAuthenticationToken getAutenticacao(HttpServletRequest requisicao) {
        String token = requisicao.getHeader(SecurityConstants.HEADER_STRING);

        try {
            String email = jwtService.validarToken(token.replace(SecurityConstants.TOKEN_PREFIX, ""));

            if (email != null) {
                Usuario usuario = (Usuario) authService.loadUserByUsername(email);
                return new UsernamePasswordAuthenticationToken(usuario, null, usuario
                        .getAuthorities());
            }
        } catch (JWTVerificationException | UsernameNotFoundException e) { }
        return null;
    }
}