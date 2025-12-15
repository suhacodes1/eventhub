import { Select } from "@chakra-ui/react";

type filterTabProps = {
  options: string[];
  filter: string;
  setFilter: (filter: string) => void;
  placeholder: string;
};

export default function FilterTab({ options, filter, setFilter, placeholder }: filterTabProps) {
  return (
    <Select
      placeholder={placeholder}
      value={filter}
      onChange={(e) => setFilter(e.target.value)}
      w="240px"
      h="45px"
      border="1px solid"
      borderColor="brand.600"
      borderRadius="16px"
      fontFamily="mono"
      color={filter === "" ? "#A3A3A3" : "#000000"}
    >
      {options.map((r) => (
        <option key={r} value={r}>
          {r.charAt(0).toUpperCase() + r.slice(1)}
        </option>
      ))}
    </Select>
  );
}
