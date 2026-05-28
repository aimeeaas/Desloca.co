package backend.desloca.Security;

import java.util.List;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.ProviderManager;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity(prePostEnabled = false, securedEnabled = false, jsr250Enabled = false)
public class SecurityConfiguration {

    private final UserDetailsService userDetailsService;

    public SecurityConfiguration(UserDetailsService userDetailsService) {
        this.userDetailsService = userDetailsService;
    }

        @Bean
        public SecurityFilterChain securityFilterChain(HttpSecurity httpSecurity) throws Exception{
        return httpSecurity
            .csrf(csrf -> csrf.disable())
            .cors(Customizer.withDefaults())
            // Use IF_REQUIRED so sessions work with login + JSESSIONID
            // .sessionManagement(session ->
            //     session.sessionCreationPolicy(SessionCreationPolicy.IF_REQUIRED))
            .authorizeHttpRequests(authorize -> authorize
                    .anyRequest().permitAll()
            )
            .formLogin(form -> form.disable())
            .headers(headers -> headers.frameOptions(frame -> frame.disable()))
            .build();
                // .requestMatchers(HttpMethod.POST, "/auth/login").permitAll()
                // .requestMatchers(HttpMethod.POST, "/auth/registro").permitAll()
                // .requestMatchers("/h2-console", "/h2-console/**").permitAll()

                // // Dashboard: apenas ADMIN e GESTOR
                // .requestMatchers("/api/dashboard").hasAnyRole("ADMIN", "GESTOR")

                // // Usuários
                // .requestMatchers(HttpMethod.GET, "/api/usuarios").hasAnyRole("ADMIN", "GESTOR")
                // .requestMatchers(HttpMethod.POST, "/api/usuarios").hasRole("ADMIN")
                // .requestMatchers(HttpMethod.DELETE, "/api/usuarios/**").hasRole("ADMIN")
                // .requestMatchers(HttpMethod.PUT, "/api/usuarios/**").authenticated()

                // // Viagens
                // .requestMatchers(HttpMethod.POST, "/api/viagens").hasAnyRole("ADMIN", "GESTOR")
                // .requestMatchers(HttpMethod.PUT, "/api/viagens/**").hasAnyRole("ADMIN", "GESTOR")
                // .requestMatchers(HttpMethod.DELETE, "/api/viagens/**").hasAnyRole("ADMIN", "GESTOR")
                // .requestMatchers(HttpMethod.GET, "/api/viagens/**").authenticated()

                // // Despesas
                // .requestMatchers(HttpMethod.POST, "/api/despesas").authenticated()
                // .requestMatchers(HttpMethod.DELETE, "/api/despesas/**").authenticated()
                // .requestMatchers(HttpMethod.GET, "/api/despesas/**").authenticated()

                // // Documentos
                // .requestMatchers("/api/documentos/**").authenticated()

                // // Perfil
                // .requestMatchers("/api/usuarios/perfil").authenticated()

                // .anyRequest().authenticated())
            // allow H2 frames
            // .headers(headers -> headers.frameOptions(frame -> frame.disable()))
            // .build();
        }
    
    @Bean
    public AuthenticationManager authenticationManager() {
        DaoAuthenticationProvider authProvider = new DaoAuthenticationProvider(userDetailsService);
        authProvider.setPasswordEncoder(passwordEncoder());
        return new ProviderManager(authProvider);
    }

    @Bean
    public PasswordEncoder passwordEncoder(){
        return new BCryptPasswordEncoder();
    }

    @Bean
    public org.springframework.web.cors.CorsConfigurationSource corsConfigurationSource() {
        org.springframework.web.cors.CorsConfiguration configuration = new org.springframework.web.cors.CorsConfiguration();
        configuration.setAllowedOrigins(List.of(
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:3000"
));
        configuration.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"));
        configuration.setAllowedHeaders(List.of("Authorization", "Cache-Control", "Content-Type", "usuarioId", "UsuarioId"));
        configuration.setAllowCredentials(true); // OBRIGATÓRIO para o JSESSIONID funcionar entre domínios diferentes

        org.springframework.web.cors.UrlBasedCorsConfigurationSource source = new org.springframework.web.cors.UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }

}
