import "@testing-library/jest-dom";
import axios from "axios";

const originalWarn = console.warn;
const originalError = console.error;

beforeAll(() => {
  console.warn = (...args: any[]) => {
    if (
      typeof args[0] === "string" &&
      (args[0].includes("React Router Future Flag Warning") ||
        args[0].includes("Relative route resolution within Splat routes"))
    ) {
      return;
    }
    originalWarn(...args);
  };

  console.error = (...args: any[]) => {
    if (
      typeof args[0] === "string" &&
      args[0].includes("React does not recognize the")
    ) {
      return;
    }
    originalError(...args);
  };
});

afterAll(() => {
  console.warn = originalWarn;
  console.error = originalError;
});

jest.mock("axios");
const mockedAxios = axios as jest.Mocked<typeof axios>;

// ensure axios.create exists before api.ts imports it
mockedAxios.create = jest.fn(() => mockedAxios);
