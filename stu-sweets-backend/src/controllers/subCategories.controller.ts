import { Request, Response } from "express";
import prisma from "../prisma/client.js";
import { HttpError } from "../utils/httpError.js";
import {
  createSubCategorySchema,
  updateSubCategorySchema,
} from "../schemas/subCategory.schema.js";

// GET ALL
export const getSubCategories = async (req: Request, res: Response) => {
  try {
    const subCategories = await prisma.subCategory.findMany({
      orderBy: { id: "asc" },
      include: { category: true },
    });

    res.json(subCategories);
  } catch {
    res.status(500).json({ message: "Failed to fetch sub-categories" });
  }
};

// CREATE
export const createSubCategory = async (req: Request, res: Response) => {
  const { name, categoryId } = createSubCategorySchema.parse(req.body);

  const category = await prisma.category.findUnique({
    where: { id: categoryId },
  });

  if (!category) {
    throw new HttpError(400, "Invalid category");
  }

  try {
    const subCategory = await prisma.subCategory.create({
      data: { name, categoryId },
      include: { category: true },
    });

    res.status(201).json(subCategory);
  } catch (err: any) {
    if (err.code === "P2002") {
      throw new HttpError(409, "Sub-category already exists");
    }

    throw err;
  }
};

// UPDATE (PATCH)
export const updateSubCategory = async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const data = updateSubCategorySchema.parse(req.body);

  if (Object.keys(data).length === 0) {
    throw new HttpError(400, "Request body cannot be empty");
  }

  if (data.categoryId !== undefined) {
    const category = await prisma.category.findUnique({
      where: { id: data.categoryId },
    });

    if (!category) {
      throw new HttpError(400, "Invalid category");
    }
  }

  try {
    const subCategory = await prisma.subCategory.update({
      where: { id },
      data,
      include: { category: true },
    });

    res.json(subCategory);
  } catch (err: any) {
    if (err.code === "P2025") {
      throw new HttpError(404, "Sub-category not found");
    }

    throw err;
  }
};

// DELETE
export const deleteSubCategory = async (req: Request, res: Response) => {
  const id = Number(req.params.id);

  try {
    await prisma.subCategory.delete({ where: { id } });
    res.status(204).send();
  } catch {
    res.status(404).json({ message: "Sub-category not found" });
  }
};