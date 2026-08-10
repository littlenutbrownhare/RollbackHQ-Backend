import swaggerJSDoc from "swagger-jsdoc";

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "RollbackHQ API",
      version: "1.0.0",
      description: "AI safety & rollback layer — Node/Express + MongoDB backend. Clients propose changes; the server decides.",
    },
    servers: [
      { url: "http://localhost:5004", description: "Local" },
      { url: "https://rollbackhq-api.onrender.com", description: "Production" },
    ],
    components: {
      securitySchemes: {
        bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" },
      },
    },
    security: [{ bearerAuth: [] }],
  },
  apis: ["./routes/*.js"], // read annotations from route files
};

const swaggerSpec = swaggerJSDoc(options);
export default swaggerSpec;