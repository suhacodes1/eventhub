import { render, screen, fireEvent, act, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { SessionContext, SessionContextProps } from "../context/SessionContext";
import PhotoGalleryModal from "../components/PhotoGalleryModal";
import axios from "axios";
import { useToast } from "@chakra-ui/react";
import { PhotoApi } from "../photoApi";

jest.mock("@chakra-ui/react", () => {
	const mockToast = jest.fn();
	return {
		Box: ({ children }: any) => <div>{children}</div>,
		Image: ({ src, alt }: any) => <img src={src} alt={alt} />,
		Modal: ({ children }: any) => <div>{children}</div>,
		ModalOverlay: () => <div>ModalOverlay</div>,
		ModalContent: ({ children }: any) => <div>{children}</div>,
		ModalFooter: ({ children }: any) => <div>{children}</div>,
		ModalBody: ({ children }: any) => <div>{children}</div>,
		Button: ({ children, onClick }: any) => <button onClick={onClick}>{children}</button>,
		IconButton: ({ icon, onClick }: any) => <button onClick={onClick}>{icon}</button>,
		Flex: ({ children }: any) => <div style={{ display: "flex" }}>{children}</div>,
		HStack: ({ children }: any) => <div style={{ display: "flex", flexDirection: "row" }}>{children}</div>,
		useToast: () => mockToast,
		Spinner: () => <div>Loading...</div>,
		Popover: ({ children }: any) => <div>{children}</div>,
		PopoverTrigger: ({ children }: any) => <div>{children}</div>,
		PopoverContent: ({ children }: any) => <div>{children}</div>,
		PopoverHeader: ({ children }: any) => <div>{children}</div>,
		PopoverBody: ({ children }: any) => <div>{children}</div>,
		PopoverArrow: () => <div>→</div>,
	};
});
jest.mock("@chakra-ui/icons", () => {
	return {
		ArrowLeftIcon: () => <span>{"<-"}</span>,
		ArrowRightIcon: () => <span>{"->"}</span>,
	};
});

jest.mock("axios");
const mockedAxios = axios as jest.Mocked<typeof axios>;

jest.mock("../photoApi", () => ({
    PhotoApi: {
        getPhotosByEventId: jest.fn(),
        uploadPhoto: jest.fn(),
        deletePhoto: jest.fn(),
    },
}));
const mockedAPI = PhotoApi as jest.Mocked<typeof PhotoApi>;

const defaultPhotos = [
	{ id: 1, eventID: 1, filepath: "1/test1.jpg" },
	{ id: 2, eventID: 1, filepath: "1/test2.jpg" },
];

jest.mock("@supabase/supabase-js", () => {
	const actual = jest.requireActual("@supabase/supabase-js");
	return {
		...actual,
		createClient: () => ({
			storage: {
				from: () => ({
					upload: jest.fn().mockResolvedValue({ data: {}, error: null }),
					getPublicUrl: (path: string) => ({
						data: { publicUrl: `https://url.com/${path}` },
					}),
					remove: jest.fn().mockResolvedValue({ data: {}, error: null }),
				}),
			},
		}),
	};
});



// helper to render with router and  context
const renderWithProviders = (
	ui: React.ReactNode,
	{
		isLoggedIn = true,
		role = null,
		accountId = null,
	}: Partial<SessionContextProps> = {}
) => {
	const defaultValue: SessionContextProps = {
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
		<MemoryRouter>
			<SessionContext.Provider value={defaultValue}>
				{ui}
			</SessionContext.Provider>
		</MemoryRouter>
	);
};

beforeEach(() => {
	jest.clearAllMocks();

	mockedAPI.getPhotosByEventId.mockImplementation((eventId) => {
		if (eventId === 1) {
			return Promise.resolve(defaultPhotos);
		}
		return Promise.resolve([]);
	})
	mockedAxios.get.mockImplementation((url) => {
		if (url.includes("/photos/1")) {
			return Promise.resolve({ data: [] })
		}
		return Promise.reject(new Error("Unexpected URL"));
	})
});


describe("Photo Gallery Modal", () => {
	const baseProps = {
		eventId: 1,
		organiserId: 1,
		isOpen: true,
		onClose: jest.fn,
	};

	it("Renders correct buttonsfor event organiser", async () => {
		await act(async () => {
			renderWithProviders(<PhotoGalleryModal {...baseProps} />, {
				accountId: 1,
			});
		})

		expect(await screen.getByText("Add Photos")).toBeInTheDocument();
		expect(screen.getAllByText("Delete Photo")[0]).toBeInTheDocument();
	});

	it("Renders correct buttons for non event organiser", async () => {
		await act(async () => {
			renderWithProviders(<PhotoGalleryModal {...baseProps} />, {
				accountId: 3,
			});
		})

		expect(screen.queryByText("Add Photos")).not.toBeInTheDocument();
		expect(screen.queryAllByText("Delete Photo").length).toBe(0);

	});

	it("Displays photos", async () => {
		await act(async () => {
			renderWithProviders(<PhotoGalleryModal {...baseProps} />, {
				accountId: 3,
			});
		})

		const images = await screen.getAllByRole('img');
		expect(images.length).toBeGreaterThanOrEqual(2);
		expect(images[1]).toHaveAttribute('src', expect.stringContaining('test1.jpg'));
	});

	it("Displays message when no photos are available", async () => {
		mockedAPI.getPhotosByEventId.mockResolvedValueOnce([]);

		await act(async () => {
			renderWithProviders(<PhotoGalleryModal {...baseProps} />, {
				accountId: 1,
			});
		})

		expect(screen.getByText("No Images available for this event")).toBeInTheDocument();
		expect(screen.queryAllByText("Delete Photo").length).toBe(0);
	});

	it("Errors when photo upload is too big", async () => {
		const largeFile = new File(["x".repeat(2 * 1024 * 1024)], "big.jpg", {
			type: "image/jpeg",
		});

		await act(async () => {
			renderWithProviders(<PhotoGalleryModal {...baseProps} />, {
				accountId: 1,
			});
		});

		await act(async () => {
			const input = document.querySelector('input[type="file"]') as HTMLInputElement;
			fireEvent.change(input, { target: { files: [largeFile] } });
		})

		expect(useToast()).toHaveBeenCalledWith(
			expect.objectContaining({
				title: "File too large",
				status: "error",
			})
		);
	});

	it("Errors when photo is of wrong type", async () => {
		const invalidFile = new File(["%PDF-1.4"], "file.pdf", {
			type: "application/pdf",
		});

		await act(async () => {
			renderWithProviders(<PhotoGalleryModal {...baseProps} />, {
				accountId: 1,
			});
		});

		await act(async () => {
			const input = document.querySelector('input[type="file"]') as HTMLInputElement;
			fireEvent.change(input, { target: { files: [invalidFile] } });
		})
		expect(useToast()).toHaveBeenCalledWith(
			expect.objectContaining({
				title: "Incorrect file type",
				status: "error",
			})
		);
	});

	it("Errors when uploading duplicate photo", async () => {
		await act(async () => {
			renderWithProviders(<PhotoGalleryModal {...baseProps} />, {
				accountId: 1,
			});
		});

		const duplicateFile = new File(["image"], "test1.jpg", {
			type: "image/jpeg",
		});

		await act(async () => {
			const input = document.querySelector('input[type="file"]') as HTMLInputElement;
			fireEvent.change(input, { target: { files: [duplicateFile] } });
		})
		expect(useToast()).toHaveBeenCalledWith(
			expect.objectContaining({
				description: "please change the file name or delete the original",
				status: "error",
			})
		);
	});


	it("Uploads multiple photos", async () => {
		mockedAPI.getPhotosByEventId.mockResolvedValueOnce([]) .mockRejectedValueOnce(defaultPhotos)

		await act(async () => {
			renderWithProviders(<PhotoGalleryModal {...baseProps} />, {
				accountId: 1,
			});
		});

		const file1 = new File(["file1"], "photo1.jpg", { type: "image/jpeg" });
		const file2 = new File(["file2"], "photo2.jpg", { type: "image/jpeg" });

		const input = document.querySelector('input[type="file"]') as HTMLInputElement;

		await act(async () => {
			fireEvent.change(input, { target: { files: [file1, file2] } });
			await Promise.resolve();
		});

		expect(mockedAPI.uploadPhoto).toHaveBeenCalledTimes(2);
		expect(mockedAPI.uploadPhoto).toHaveBeenCalledWith(1, "1/photo1.jpg");
		expect(mockedAPI.uploadPhoto).toHaveBeenCalledWith(1, "1/photo2.jpg");
	});

	it("Deletes Photos", async () => {
		mockedAPI.getPhotosByEventId
			.mockResolvedValueOnce(defaultPhotos)
			.mockResolvedValueOnce([defaultPhotos[1]]);

		await act(async () => {
			renderWithProviders(<PhotoGalleryModal {...baseProps} />, {
				accountId: 1,
			});
		});

		await act(async () => {
			const deleteButtons = screen.getAllByText("Delete Photo");
			fireEvent.click(deleteButtons[0]);
		})

		await act(async () => {
			const confirmDeleteButtons = await screen.findAllByText("Delete Photo");
			fireEvent.click(confirmDeleteButtons[1]);
		})

		expect(mockedAPI.deletePhoto).toHaveBeenCalledWith(1);
	});

})