# Mel

Aplicación modular de escritorio para gestionar bibliotecas musicales multi-disco, auditar compatibilidad de portadas y letras `.lrc` (enfocada inicialmente en el reproductor Snowsky Disc) y evolucionar hacia un reproductor de escritorio moderno.

## Principios de arquitectura
- **Solo lectura sobre discos maestros:** el análisis nunca modifica los archivos originales; las correcciones se generan sobre copias controladas para el dispositivo.
- **Núcleo desacoplado de la vista:** lógica de dominio en Java puro/Spring Boot, operable primero por consola y preparada para exponer API REST a React + Electron sin reescribir el núcleo.
- **Esquema versionado:** migraciones explícitas con Flyway sobre SQLite (`ddl-auto: validate`).

## Stack actual (Módulo 1)
- Java 21
- Spring Boot 3.5 (Spring Data JPA / Hibernate)
- SQLite + HikariCP (pool de 1 conexión en modo WAL)
- Flyway
- JAudiotagger
- Maven

## Estado del proyecto
- [x] Paso 0: Estructura base, configuración SQLite/HikariCP y migración `V1__init.sql` (7 tablas).
- [ ] Módulo 1: Gestión de carpetas maestras (`watched_roots`), escaneo incremental multi-disco y auditoría de portadas/letras.
- [ ] Módulo 2: Sincronización de orden de playlists de Spotify.
- [ ] Módulo 3: Generación y reparación no destructiva de portadas y `.lrc`.
- [ ] Módulo 4: Interfaz React + Electron y motor de reproducción nativo.

## Ejecución local
Requisitos: JDK 21 y Maven.

```bash
mvn spring-boot:run