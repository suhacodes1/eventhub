import { useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { useToast, Spinner, VStack, Text } from "@chakra-ui/react";
import api from "../api";

export default function PaymentSuccess() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const toast = useToast();

  useEffect(() => {
    const confirmPayment = async () => {
      try {
        const paymentId = params.get("paymentId");
        if (!paymentId) return;

        // Confirm the payment + RSVP on backend
        const res = await api.post(
          `/payments/confirm/${paymentId}`,
          {}
        );

        toast({
          title: "Payment successful & RSVP confirmed!",
          description: "You are now registered for this event.",
          status: "success",
          duration: 4000,
          isClosable: true,
          position: "bottom-right",
        });

        // redirect back to event details
        setTimeout(() => {
          navigate(`/eventdetails/${res.data.eventId}`);
        }, 2000);
      } catch (err) {
        toast({
          title: "Payment confirmation failed",
          description: "Please try again later.",
          status: "error",
          duration: 4000,
          isClosable: true,
          position: "bottom-right",
        });
        navigate("/");
      }
    };

    confirmPayment();
  }, [params, navigate, toast]);

  return (
    <VStack h="100vh" justify="center" spacing={4}>
      <Spinner size="xl" />
      <Text fontFamily="mono">Processing your payment...</Text>
    </VStack>
  );
}
