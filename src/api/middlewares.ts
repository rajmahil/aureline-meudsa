import {
  defineMiddlewares,
  MedusaNextFunction,
  MedusaRequest,
  MedusaResponse,
} from "@medusajs/framework";
import * as z from "zod";

export default defineMiddlewares({
  routes: [
    {
      matcher: "/admin/products/:id/options/*",
      method: ["POST", "DELETE"],
      additionalDataValidator: {
        values: z.any().optional(), //url or hex
        type: z.string().optional(), //specific if teh swatch is a  color or image
      },
      middlewares: [
        (req: MedusaRequest, res: MedusaResponse, next: MedusaNextFunction) => {
          console.log(req.method, "request method");

          next();
        },
      ],
    },
  ],
});
