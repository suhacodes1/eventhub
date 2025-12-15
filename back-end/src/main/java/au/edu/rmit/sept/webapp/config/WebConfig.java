package au.edu.rmit.sept.webapp.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

// tells Spring class abt bean def
@Configuration
// class name
public class WebConfig {
    // bean = Spring bean for configs
    @Bean
    // corsConfigurer = returns CORS for app
    public WebMvcConfigurer corsConfigurer() {
        return new WebMvcConfigurer() {
            @Override
            // provides registry
            public void addCorsMappings(CorsRegistry registry) {
                // endpoint MUST start from "/api/**"
                registry.addMapping("/api/**")
                        // frontend MUST be on 3000 (CHANGE this is NOT)
                        .allowedOrigins("http://localhost:3000")
                        // http methods
                        .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS")
                        // allows sending cookie or other credentials
                        .allowCredentials(true);
            }
        };
    }
}
