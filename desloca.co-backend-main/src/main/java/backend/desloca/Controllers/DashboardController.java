package backend.desloca.Controllers;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import backend.desloca.DTOs.DashboardDTO;
import backend.desloca.Services.DashboardService;

@RestController
@CrossOrigin(origins = "*", allowedHeaders = "*")
@RequestMapping("/api/dashboard")
public class DashboardController {

    @Autowired
    private DashboardService dashboardService;

    // @GetMapping
    // public ResponseEntity<DashboardDTO> obterDashboard() {
    //     Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
    //     if (authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())) {
    //         return ResponseEntity.status(401).build();
    //     }

    //     Usuario usuario = (Usuario) authentication.getPrincipal();
    //     DashboardDTO dashboard = dashboardService.construirDashboard(usuario.getId());
    //     return ResponseEntity.ok(dashboard);
    // }

    @GetMapping("/{usuarioId}")
        public ResponseEntity<DashboardDTO> obterDashboard(@PathVariable Long usuarioId) {
            try {
                DashboardDTO dashboard = dashboardService.construirDashboard(usuarioId);
                return ResponseEntity.ok(dashboard);
            } catch (RuntimeException e) {
                return ResponseEntity.notFound().build(); 
            }
        }

}