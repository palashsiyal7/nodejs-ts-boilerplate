import { Router } from "express";
import productRoutes from "./product";
import customerRoutes from "./customer";

export default function defineRoutes(expressRouter: Router): void {
  productRoutes(expressRouter);
  customerRoutes(expressRouter);
}
