// src/__tests__/test-utils.tsx
import { render } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { SessionContext } from "./context/SessionContext";
import React from "react";

export function renderWithSession(
  children: React.ReactNode,
  {
    isLoggedIn,
    role,
    accountId,
  }: { isLoggedIn: boolean; role: string | null; accountId: number | null }
) {
  const values = {
    isLoggedIn,
    role,
    accountId,
    setIsLoggedIn: jest.fn(),
    setRole: jest.fn(),
    setAccountId: jest.fn(),
    refreshSession: jest.fn().mockResolvedValue(undefined),
    logout: jest.fn(),
  };
  return render(
    <SessionContext.Provider value={values}>
      <MemoryRouter>{children}</MemoryRouter>
    </SessionContext.Provider>
  );
}
