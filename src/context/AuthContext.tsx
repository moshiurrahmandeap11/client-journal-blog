"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";

export type UserRole = "user" | "admin";

export interface AuthUser {
  id: string;
  name: string;
  username: string;
  email: string;
  role: UserRole;
  status: string;
  avatar: string | null;
  bio: string | null;
  createdAt: string;
  updatedAt: string;
