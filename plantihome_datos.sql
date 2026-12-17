--
-- PostgreSQL database dump
--

\restrict bM4tlJHT45oRt0zbKWRXe1EwZkdWQS3w1nWPSr8bMN166isu1mpSi1NSEUo9Nje

-- Dumped from database version 16.16
-- Dumped by pg_dump version 16.16

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Data for Name: categorias; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.categorias (id, nombre, descripcion, activo, "eliminadoEn") FROM stdin;
1	Interior	Plantas para espacios interiores	t	\N
2	Suculentas	Plantas que almacenan agua	t	\N
3	Cactus	Cactus ornamentales	t	\N
\.


--
-- Data for Name: plantas; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.plantas (id, id_categoria, nombre, precio, imagen, descripcion, activo, "creadoEn") FROM stdin;
1	1	Monstera deliciosa	85	https://images.unsplash.com/photo-1614594975525-e45190c55d0b?w=700	Planta tropical de hojas grandes y decorativas.	t	2026-12-15 01:34:36.409484
2	2	Echeveria	35	https://images.unsplash.com/photo-1518531933037-91b2f5f229cc?w=700	Suculenta compacta ideal para espacios iluminados.	t	2026-12-15 01:34:36.460774
3	3	Cactus	30	https://images.unsplash.com/photo-1509423350716-97f2360af7e4?w=700	Cactus ornamental de bajo mantenimiento.	t	2026-12-15 01:34:36.486829
\.


--
-- Data for Name: guia_cuidado; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.guia_cuidado (id, id_planta, riego, iluminacion, ubicacion, frecuencia, recomendaciones) FROM stdin;
1	1	Cuando se seque la capa superior	Luz indirecta brillante	Interior luminoso	Semanal o seg??n sustrato	Evitar exceso de agua
2	2	Escaso	Luz abundante	Interior luminoso	Semanal o seg??n sustrato	Evitar exceso de agua
3	3	Solo con sustrato seco	Luz abundante	Interior luminoso	Semanal o seg??n sustrato	Evitar exceso de agua
\.


--
-- Data for Name: permisos; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.permisos (id, nombre, descripcion) FROM stdin;
1	gestionar_plantas	CRUD de plantas
2	gestionar_categorias	CRUD de categor??as
3	gestionar_inventario	Gesti??n de inventario
4	gestionar_pedidos	Gesti??n de pedidos
5	ver_reportes	Reportes PDF
6	gestionar_usuarios	Usuarios y roles
\.


--
-- Data for Name: roles; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.roles (id, nombre, descripcion) FROM stdin;
1	admin	Administrador del sistema
2	cliente	Cliente del sistema
3	vendedor	Gestor de ventas
\.


--
-- Data for Name: rol_permiso; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.rol_permiso (id_rol, id_permiso) FROM stdin;
1	1
1	2
1	3
1	4
1	5
1	6
3	4
2	4
\.


--
-- Name: categorias_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.categorias_id_seq', 6, true);


--
-- Name: guia_cuidado_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.guia_cuidado_id_seq', 6, true);


--
-- Name: permisos_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.permisos_id_seq', 12, true);


--
-- Name: plantas_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.plantas_id_seq', 3, true);


--
-- Name: roles_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.roles_id_seq', 6, true);


--
-- PostgreSQL database dump complete
--

\unrestrict bM4tlJHT45oRt0zbKWRXe1EwZkdWQS3w1nWPSr8bMN166isu1mpSi1NSEUo9Nje

