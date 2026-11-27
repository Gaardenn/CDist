package com.ursominhoco.cdist.exception;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.ConstraintViolation;
import jakarta.validation.ConstraintViolationException;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.validation.BindingResult;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.HashMap;
import java.util.Map;
import java.util.Set;

@RestControllerAdvice
public class ExceptionHandlerAdvice {

    // 400

    @ExceptionHandler({MethodArgumentNotValidException.class})
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public ApiError handlerValidationException(MethodArgumentNotValidException exception, HttpServletRequest request){
        BindingResult bindingResult = exception.getBindingResult();
        Map<String,String> errors = new HashMap<>();
        for (FieldError fieldError : bindingResult.getFieldErrors()) {
            errors.put(fieldError.getField(), fieldError.getDefaultMessage());
        }
        return new ApiError(HttpStatus.BAD_REQUEST.value(), "Erro de validação!", request.getServletPath(), errors);
    }

    @ExceptionHandler({ConstraintViolationException.class})
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public ApiError handlerValidationException(ConstraintViolationException exception, HttpServletRequest request) {
        Set<ConstraintViolation<?>> bindingResult = exception.getConstraintViolations();
        Map<String,String> errors = new HashMap<>();
        for (ConstraintViolation<?> constraintViolation : bindingResult) {
            errors.put(constraintViolation.getPropertyPath().toString(), constraintViolation.getMessage());
        }
        return new ApiError(HttpStatus.BAD_REQUEST.value(), "Erro de validação!", request.getServletPath(), errors);
    }

    @ExceptionHandler({HttpMessageNotReadableException.class})
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public ApiError handlerValidationException(HttpMessageNotReadableException exception, HttpServletRequest request) {
        return new ApiError(HttpStatus.BAD_REQUEST.value(), "Erro de validação!", request.getServletPath());
    }

    // 401

    @ExceptionHandler({AuthenticationException.class})
    @ResponseStatus(HttpStatus.UNAUTHORIZED)
    public ApiError handlerValidationException(AuthenticationException exception, HttpServletRequest request) {
        return new ApiError(HttpStatus.UNAUTHORIZED.value(), "Erro de autenticação!", request.getServletPath());
    }

    // 409

    @ExceptionHandler({DataIntegrityViolationException.class})
    @ResponseStatus(HttpStatus.CONFLICT)
    public ApiError handlerValidationException(DataIntegrityViolationException exception, HttpServletRequest request) {
        return new ApiError(HttpStatus.CONFLICT.value(), "Erro de conflito!", request.getServletPath());
    }

    // 404

    @ExceptionHandler({RecursoNaoEncontradoException.class})
    @ResponseStatus(HttpStatus.NOT_FOUND)
    public ApiError handlerNaoEncontrado(RecursoNaoEncontradoException exception, HttpServletRequest request) {
        return new ApiError(HttpStatus.NOT_FOUND.value(), exception.getMessage(), request.getServletPath());
    }

    // 400 (frete)

    @ExceptionHandler({FreteNaoCalculavelException.class})
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public ApiError handlerFreteNaoCalculavel(FreteNaoCalculavelException exception, HttpServletRequest request) {
        return new ApiError(HttpStatus.BAD_REQUEST.value(), exception.getMessage(), request.getServletPath());
    }

    // 503

    @ExceptionHandler({LogisticaIndisponivelException.class})
    @ResponseStatus(HttpStatus.SERVICE_UNAVAILABLE)
    public ApiError handlerLogisticaIndisponivel(LogisticaIndisponivelException exception, HttpServletRequest request) {
        return new ApiError(HttpStatus.SERVICE_UNAVAILABLE.value(), exception.getMessage(), request.getServletPath());
    }
<<<<<<< HEAD

    // 409 (estoque)

    @ExceptionHandler({EstoqueInsuficienteException.class})
    @ResponseStatus(HttpStatus.CONFLICT)
    public ApiError handlerEstoqueInsuficiente(EstoqueInsuficienteException exception, HttpServletRequest request) {
        return new ApiError(HttpStatus.CONFLICT.value(), exception.getMessage(), request.getServletPath());
    }
=======
>>>>>>> 39e99e6 (feat: adiciona LogisticaClient para cotar o frete com erro 503 quando a logística cai)
}