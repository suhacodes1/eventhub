import { useEffect, useState } from "react";
import { Switch, FormControl, FormLabel, Flex, MenuItem } from "@chakra-ui/react";
import api from "../api";
import { useSession } from "../context/SessionContext";

export default function NotificationPreferences() {
    const { accountId } = useSession();
    const [notificationsEnabled, setNotificationsEnabled] = useState(false);
    const [emailNotificationsEnabled, setEmailNotificationsEnabled] = useState(false);

    useEffect(() => {
        const fetchNotificationsEnabled = async () => {
            try {
                const res = await api.get(`/notifications/${accountId}/notifications-preferences`);
                console.log(res.data.notificationsEnabled);
                setNotificationsEnabled(res.data.notificationsEnabled);
            } catch (error) {
                console.error(error);
            }
        };
        const fetchEmailNotificationsEnabled = async () => {
            try {
                const res = await api.get(`/notifications/${accountId}/email-notifications-preferences`);
                setEmailNotificationsEnabled(res.data.emailNotificationsEnabled);
                console.log(res.data.emailNotificationsEnabled);
            } catch (error) {
                console.error(error);
            }
        };
        fetchNotificationsEnabled();
        fetchEmailNotificationsEnabled();
    }, [accountId]);

    const handleNotificationsEnabledChange = async (value: boolean) => {
        setNotificationsEnabled(value);
        try {
            await api.patch(`/notifications/${accountId}/notifications-preferences`, null, { params: { notificationsEnabled: value }, withCredentials: true });
        } catch (error) {
            console.error(error);
        }
    };

    const handleEmailNotificationsEnabledChange = async (value: boolean) => {
        setEmailNotificationsEnabled(value);
        try {
            await api.patch(`/notifications/${accountId}/email-notifications-preferences`, null, { params: { emailNotificationsEnabled: value }, withCredentials: true });
        } catch (error) {
            console.error(error);
        }
    };

    return (
        <MenuItem borderRadius="16px" bg="background.light" color="black" fontFamily="mono" fontSize="20px" fontWeight="400" lineHeight="normal">
            <Flex direction="column">
                <FormControl>
                    <FormLabel fontFamily="mono" fontSize="20px" fontWeight="400" lineHeight="normal">Notifications</FormLabel>
                    <Switch isChecked={notificationsEnabled} onChange={() => handleNotificationsEnabledChange(!notificationsEnabled)} />
                </FormControl>
                <FormControl>
                    <FormLabel fontFamily="mono" fontSize="20px" fontWeight="400" lineHeight="normal">Email Notifications</FormLabel>
                    <Switch isChecked={emailNotificationsEnabled} onChange={() => handleEmailNotificationsEnabledChange(!emailNotificationsEnabled)} />
                </FormControl>
            </Flex>
        </MenuItem>
    );

}