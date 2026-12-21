package com.artvault;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;

@SpringBootApplication
@ConfigurationPropertiesScan
public class ArtvaultApplication {

	public static void main(String[] args) {
		SpringApplication.run(ArtvaultApplication.class, args);
	}

}
