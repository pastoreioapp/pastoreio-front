import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";

type Props = {
    id: string;
    rotulo: string;
    children: React.ReactNode;
};

export function CampoRotulado({ id, rotulo, children }: Props) {
    return (
        <Stack gap={0.75} width="100%">
            <Typography component="label" htmlFor={id}>
                {rotulo}
            </Typography>
            {children}
        </Stack>
    );
}
