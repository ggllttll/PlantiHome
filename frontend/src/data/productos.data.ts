import type { Producto } from "../types";

export const productos: Producto[] = [
  {
    id: 1,
    nombre: "Monstera deliciosa",
    precio: 85,
    imagen: "https://images.unsplash.com/photo-1614594975525-e45190c55d0b?w=700",
    categoria: "Interior",
    descripcion: "Planta tropical de hojas grandes y decorativas, ideal para interiores iluminados.",
    stock: 12,
    riego: "Regar cuando los primeros centímetros del sustrato estén secos.",
    iluminacion: "Luz indirecta brillante."
  },
  {
    id: 2,
    nombre: "Sansevieria",
    precio: 55,
    imagen: "https://images.unsplash.com/photo-1593482892290-f54927ae2b0a?w=700",
    categoria: "Interior",
    descripcion: "Planta resistente y de fácil mantenimiento, adecuada para distintos espacios.",
    stock: 18,
    riego: "Regar moderadamente y dejar secar el sustrato entre riegos.",
    iluminacion: "Luz indirecta; tolera espacios con poca luz."
  },
  {
    id: 3,
    nombre: "Suculenta Echeveria",
    precio: 25,
    imagen: "https://images.unsplash.com/photo-1509423350716-97f2360af7e4?w=700",
    categoria: "Suculentas",
    descripcion: "Planta compacta con hojas carnosas, apropiada para macetas pequeñas.",
    stock: 25,
    riego: "Regar solo cuando el sustrato esté completamente seco.",
    iluminacion: "Lugar muy luminoso, con algunas horas de sol suave."
  },
  {
    id: 4,
    nombre: "Cactus pequeño",
    precio: 30,
    imagen: "https://images.unsplash.com/photo-1501004318641-b39e6451bec6?w=700",
    categoria: "Cactus",
    descripcion: "Cactus ornamental de tamaño pequeño para escritorios y repisas.",
    stock: 20,
    riego: "Riego escaso; evitar que quede agua acumulada.",
    iluminacion: "Mucha luz natural."
  },
  {
    id: 5,
    nombre: "Pothos",
    precio: 45,
    imagen: "https://images.unsplash.com/photo-1497250681960-ef046c08a56e?w=700",
    categoria: "Interior",
    descripcion: "Planta colgante de hojas verdes, fácil de adaptar a diferentes ambientes.",
    stock: 9,
    riego: "Regar cuando la superficie del sustrato comience a secarse.",
    iluminacion: "Luz indirecta media o brillante."
  },
  {
    id: 6,
    nombre: "Aloe vera",
    precio: 40,
    imagen: "https://images.unsplash.com/photo-1596547609652-9cf5d8d6fb6c?w=700",
    categoria: "Suculentas",
    descripcion: "Planta de hojas carnosas que almacena agua y requiere poco riego.",
    stock: 14,
    riego: "Regar poco y permitir que el sustrato se seque completamente.",
    iluminacion: "Luz abundante; puede recibir sol gradual."
  }
];
