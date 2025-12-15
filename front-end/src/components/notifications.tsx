import { useEffect } from "react";
import { useNotifications } from "../context/NotificationContext";
import { IconButton, Menu, MenuButton, MenuList, MenuItem, Image, Spinner, Text } from "@chakra-ui/react";
 

export default function Notifications() {
  const { notifications, loading, error, refresh, markRead} = useNotifications();

  useEffect(() => {
    refresh();
  }, [refresh]);

  const unreadCount = notifications.filter((notification) => !notification.read).length;

  

  return (
    <Menu>
      <MenuButton
        as={IconButton}
        aria-label="notifications menu"
        icon={<Image src={unreadCount > 0 ? "/notifications_unread.svg" : "/notifications.svg"} alt="notifications" w="32px" h="32px" />}
        variant="ghost"
        borderRadius="full"
      />
      <MenuList bg="background.light" shadow="lg" borderRadius="16px" border="1px solid #000">
        {loading && <MenuItem><Spinner /></MenuItem>}
        {error && <MenuItem><Text>{error}</Text></MenuItem>}
        {notifications.length === 0 && <MenuItem borderRadius="16px" bg="background.light" color="black" fontFamily="mono" fontSize="20px" fontWeight="400" lineHeight="normal"><Text>No notifications</Text></MenuItem>}
        {notifications.map((notification) => (
          <MenuItem key={notification.id} onClick={() => markRead(notification.id)} borderRadius="16px" bg="background.light" color={notification.read ? "black" : "brand.500"} fontFamily="mono" fontSize="20px" fontWeight="400" lineHeight="normal">
            <Text>
              {notification.title}: {notification.body}
            </Text>
          </MenuItem>
        ))}
      </MenuList>
    </Menu>
  );
}