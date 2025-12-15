import {
    Box,
    Image,
    Modal,
    ModalOverlay,
    ModalContent,
    ModalFooter,
    ModalBody,
    Button,
    IconButton,
    Flex,
    HStack,
    useToast,
    Spinner,
    Popover,
    PopoverTrigger,
    PopoverContent,
    PopoverHeader,
    PopoverBody,
    PopoverArrow,
} from "@chakra-ui/react";
import { ArrowLeftIcon, ArrowRightIcon } from "@chakra-ui/icons";
import { useSession } from "../context/SessionContext";
import { useEffect, useState, useRef, useCallback } from "react";
import { Photo, PhotoApi } from "../photoApi";

//supabase connection with public api key
import { createClient } from "@supabase/supabase-js";
const supabase = createClient('https://plllvlvdvfxnvnopqpfl.supabase.co', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBsbGx2bHZkdmZ4bnZub3BxcGZsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTg3NjQxNjEsImV4cCI6MjA3NDM0MDE2MX0.bI2XxEPDhZ7QJtwt_N7Z7jFhNuvnZKPBBsU4_T7MuHU');

interface PhotoGalleryProps {
    eventId: number;
    organiserId: number;
    isOpen: boolean;
    onClose: () => void;
};


const PhotoGalleryModal = ({ eventId, organiserId, isOpen, onClose }: PhotoGalleryProps) => {
    const { accountId } = useSession()
    const toast = useToast();

    const [images, setImages] = useState<Photo[]>([]);
    const [loading, setLoading] = useState(false);



    const fetchImages = useCallback(async () => {
        setLoading(true);
        try {
            const res = await PhotoApi.getPhotosByEventId(eventId);
            setImages(res);
        } catch (err) {
            console.error("failed to fetch event photos", err);
        } finally {
            setLoading(false);
        }
    }, [eventId]);


    useEffect(() => {
        fetchImages();
    }, [fetchImages])

    //<-------------- Add photo helpers ------------------->
    const MAX_FILE_SIZE_MB = 1;
    const fileInputRef = useRef<HTMLInputElement>(null);
    const handleAddPhotosClick = () => {
        fileInputRef.current?.click();
    };
    const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const files = event.target.files;
        const validFiles: File[] = [];

        if (!files) return;

        Array.from(files).forEach((file) => {
            const isImage = file.type.startsWith("image/");
            const isSizeValid = file.size <= MAX_FILE_SIZE_MB * 1024 * 1024;
            if (!isImage) {
                toast({
                    title: "Incorrect file type",
                    description: `${file.name} is not accepted`,
                    status: "error",
                    duration: 3000,
                    isClosable: true,
                    position: "bottom-right",
                });
            } else if (!isSizeValid) {
                toast({
                    title: "File too large",
                    description: `${file.name} exceeds the ${MAX_FILE_SIZE_MB}MB limit.`,
                    status: "error",
                    duration: 3000,
                    isClosable: true,
                    position: "bottom-right",
                });
            } else {
                validFiles.push(file);
            }
        });
        if (validFiles && validFiles.length > 0) {
            setLoading(true);
            await Promise.all(validFiles.map(file => uploadPhoto(file)));
            await fetchImages();

        }
    };

    const uploadPhoto = async (file: File) => {
        const newPilepath = `${eventId}/${file.name}`;
        if (images.some(image => image.filepath === newPilepath)) {
            toast({
                title: `A file called ${file.name} already exists`,
                description: "please change the file name or delete the original",
                status: "error",
                duration: 3000,
                isClosable: true,
                position: "bottom-right",
            })
            return;
        }
        const { error } = await supabase.storage.from('event_photos').upload(newPilepath, file)
        if (error) {
            toast({
                title: `Error uploading ${file.name}`,
                description: error.message,
                status: "error",
                duration: 3000,
                isClosable: true,
                position: "bottom-right",
            })
        } else {
            try {
                await PhotoApi.uploadPhoto(eventId, newPilepath);
            } catch (axiosError: any) {
                toast({
                    title: "Error saving photo metadata",
                    description: axiosError.message || "Something went wrong.",
                    status: "error",
                    duration: 3000,
                    isClosable: true,
                    position: "bottom-right",
                });
            }
            toast({
                title: "Success uploading",
                description: `${file.name} uploaded`,
                status: "success",
                duration: 3000,
                isClosable: true,
                position: "bottom-right",
            })
        }
    };

    const deletePhoto = async (photo: Photo) => {
        try {
            await PhotoApi.deletePhoto(photo.id);
            await supabase.storage.from('event_photos').remove([photo.filepath]);
            await fetchImages();
        } catch (axiosError: any) {
            toast({
                title: "Error deleting photo",
                description: axiosError.message || "Please try again",
                status: "error",
                duration: 3000,
                isClosable: true,
                position: "bottom-right",
            })
        }
    }


    //<-----------------Gallery navigation---------------->
    const [currentIndex, setCurrentIndex] = useState(0);
    const showPrev = useCallback(() => {
        setCurrentIndex(prev => (prev === 0 ? images.length - 1 : prev - 1));
    }, [images.length]);

    const showNext = useCallback(() => {
        setCurrentIndex(prev => (prev === images.length - 1 ? 0 : prev + 1));
    }, [images.length]);
    const selectImage = (index: number) => {
        setCurrentIndex(index);
    };
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (images.length === 0) return;
            if (e.key === "ArrowLeft") showPrev();
            if (e.key === "ArrowRight") showNext();
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [images.length, showNext, showPrev]);

    if (loading) return (
        <Modal isOpen={isOpen} onClose={onClose}>
            <ModalOverlay />
            <ModalContent
                bg="background.light"
                px={10}
                py={6}
                borderRadius="30"
                fontFamily="mono"
                maxW="66vw"
                mx="auto"
                w="90%">
                <ModalBody>
                    <Spinner size='xl' />
                </ModalBody>
                <ModalFooter>
                    <Button
                        bg="brand.600"
                        color="white"
                        borderRadius="full"
                        fontFamily="mono"
                        _hover={{ bg: "#4F0000" }}
                        onClick={onClose}
                    >
                        Close
                    </Button>
                </ModalFooter>
            </ModalContent>
        </Modal>
    )

    return (
        <Modal isOpen={isOpen} onClose={onClose}>
            <ModalOverlay />
            <ModalContent
                bg="background.light"
                px={10}
                py={6}
                borderRadius="30"
                fontFamily="mono"
                maxW="66vw"
                mx="auto"
                w="90%">
                <ModalBody>
                    {loading ? (
                        <Spinner size='xl' />
                    ) : (
                        <div>
                            {images.length === 0 ? (
                                <p>No Images available for this event</p>
                            ) : (
                                <div>
                                    {/* Main Image */}
                                    <Box padding={6}>
                                        <Flex justify="center" align="center" position="relative">
                                            <IconButton
                                                icon={<ArrowLeftIcon color="brand.600" />}
                                                size='lg'
                                                onClick={showPrev}
                                                position="absolute"
                                                left="-50px" // pushes it outside the image
                                                top="50%"
                                                transform="translateY(-50%)"
                                                aria-label="Previous"
                                                background="transparent"
                                                _hover={{ background: "transparent" }}
                                                _active={{ background: "transparent" }}
                                            />
                                            <Image
                                                src={supabase.storage.from('event_photos').getPublicUrl(images[currentIndex].filepath).data.publicUrl}
                                                maxH="400px"
                                                objectFit="contain"
                                            />
                                            <IconButton
                                                icon={<ArrowRightIcon color="brand.600" />}
                                                size='lg'
                                                onClick={showNext}
                                                position="absolute"
                                                right="-50px" // pushes it outside the image
                                                top="50%"
                                                transform="translateY(-50%)"
                                                aria-label="Next"
                                                background="transparent"
                                                _hover={{ background: "transparent" }}
                                                _active={{ background: "transparent" }}
                                            />
                                        </Flex>
                                    </Box>

                                    {/* Thumbnails */}
                                    <Flex mt={4} justify="center" gap={2}>
                                        {images.map((image, index) => (
                                            <Box
                                                key={index}
                                                border={index === currentIndex ? "2px solid teal" : "none"}
                                                cursor="pointer"
                                                onClick={() => selectImage(index)}
                                            >
                                                <Image
                                                    src={supabase.storage.from('event_photos').getPublicUrl(image.filepath).data.publicUrl}
                                                    boxSize="60px"
                                                    objectFit="cover"
                                                />
                                            </Box>
                                        ))}
                                    </Flex>
                                </div>
                            )
                            }
                        </div>
                    )}
                </ModalBody>
                <ModalFooter>
                    {accountId === organiserId && (
                        <HStack mr='30%'>

                            <input
                                type="file"
                                accept="image/*"
                                multiple
                                ref={fileInputRef}
                                style={{ display: "none" }}
                                onChange={handleFileChange}
                            />

                            <Button
                                onClick={handleAddPhotosClick}
                                bg="green"
                                color="white"
                                borderRadius="full"
                                fontFamily="mono"
                                _hover={{ bg: "#125f0cff" }}
                            > Add Photos</Button>

                            {images.length >= 1 && (
                                <Popover>
                                    <PopoverTrigger>
                                        <Button
                                            bg="red"
                                            color="white"
                                            borderRadius="full"
                                            fontFamily="mono"
                                            _hover={{ bg: "#5f0c0cff" }}
                                        >Delete Photo</Button>
                                    </PopoverTrigger>
                                    <PopoverContent>
                                        <PopoverArrow />
                                        <PopoverHeader>Are you sure?</PopoverHeader>
                                        <PopoverBody>
                                            <Button
                                                onClick={() => deletePhoto(images[currentIndex])}
                                                bg="red"
                                                color="white"
                                                borderRadius="full"
                                                fontFamily="mono"
                                                _hover={{ bg: "#5f0c0cff" }}
                                            >Delete Photo</Button>

                                        </PopoverBody>

                                    </PopoverContent>
                                </Popover>
                            )}
                        </HStack>
                    )}
                    <Button
                        bg="brand.600"
                        color="white"
                        borderRadius="full"
                        fontFamily="mono"
                        _hover={{ bg: "#4F0000" }}
                        onClick={onClose}
                    >
                        Close
                    </Button>
                </ModalFooter>
            </ModalContent>
        </Modal>
    )
};

export default PhotoGalleryModal;