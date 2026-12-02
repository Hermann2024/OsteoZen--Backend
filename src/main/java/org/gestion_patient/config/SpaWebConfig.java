package org.gestion_patient.config;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.RequestMapping;

/**
 * Renvoie index.html pour les routes React Router (hors API / login / docs).
 * `/` et les assets sont servis depuis classpath:/static/.
 */
@Controller
public class SpaWebConfig {

    @RequestMapping(value = {
            "/{path:^(?!api|login|swagger-ui|v3|actuator|assets)[^\\.]*}",
            "/{path:^(?!api|login|swagger-ui|v3|actuator|assets)[^\\.]*}/**"
    })
    public String forward() {
        return "forward:/index.html";
    }
}
