import {
  Button,
  ButtonGroup,
  CardKpi,
  CardStats,
  Container,
  Grid,
  Section,
  Sidebar,
  Stack,
  Table,
  TableCell,
  TableHeader,
  TableHeaderCell,
  TableRow,
  Text,
  TopNavigation,
  useBreakpoint
} from "@ads/ui-web";

const navigation = [
  { id: "overview", label: "Genel bakış", href: "#", active: true },
  { id: "orders", label: "Siparişler", href: "#" }
];
const kpis = [
  { label: "Günlük ciro", value: "₺184.320", increase: "+12,4%", description: "dünle kıyasla" },
  { label: "Yeni sipariş", value: "1.284", increase: "+8,1%", description: "son 24 saat" },
  { label: "İade oranı", value: "%2,3", decrease: "-0,4 puan", description: "bu hafta" },
  { label: "Ort. sepet", value: "₺143,50", increase: "+3,9%", description: "bu ay" }
];
const orders = [
  { customer: "Elif Yıldız", company: "Kuzey Lojistik", status: "Hazırlanıyor", amount: "₺12.480" },
  { customer: "Mert Aydın", company: "Atlas Yapı", status: "Kargoda", amount: "₺8.950" },
  { customer: "Zeynep Kaya", company: "Mavi Tekstil", status: "Teslim edildi", amount: "₺21.300" }
];

export function OrdersDashboard() {
  const { device, isMobile, isDesktop } = useBreakpoint();
  const content = (
    <Section as="main" surface="base" spacing="md" aria-label="Sipariş özeti">
      <Container size="wide" device={device}>
        <Stack gap="lg">
          <Stack direction="horizontal" justify="between" align="end" wrap gap="md">
            <Text variant={isMobile ? "heading-lg" : "heading-xl"} as="h1">Sipariş özeti</Text>
            <ButtonGroup aria-label="Sayfa işlemleri">
              <Button variant="outline">Dışa aktar</Button>
              <Button variant="primary">Yeni sipariş</Button>
            </ButtonGroup>
          </Stack>
          <Grid columns={4} gap="md">
            {kpis.map((metric) =>
              !isDesktop ? (
                <CardStats key={metric.label} label={metric.label} value={metric.value} caption={metric.description} />
              ) : (
                <CardKpi
                  key={metric.label}
                  metrics={[metric]}
                  showIncrease={Boolean(metric.increase)}
                  showDecrease={Boolean(metric.decrease)}
                  showMore={false}
                />
              )
            )}
          </Grid>
          <Table aria-label="Son siparişler">
            <TableHeader selectable={false}>
              <TableHeaderCell label="Müşteri" />
              <TableHeaderCell label="Durum" />
              {isMobile ? null : <TableHeaderCell label="Tutar" />}
            </TableHeader>
            {orders.map((order) => (
              <TableRow key={order.customer} selectable={false}>
                <TableCell type="identity" name={order.customer} supportingText={order.company} />
                <TableCell type="status" statusLabel={order.status} />
                {isMobile ? null : <TableCell type="value" value={order.amount} />}
              </TableRow>
            ))}
          </Table>
        </Stack>
      </Container>
    </Section>
  );

  if (isMobile) {
    return (
      <>
        <TopNavigation device="mobile" />
        {content}
      </>
    );
  }
  return (
    <Stack direction="horizontal" gap="xs" align="stretch">
      <Sidebar defaultOpen={isDesktop} items={navigation} errorItemLabel="Çıkış yap" profile={{ initials: "GO", name: "Gamze O.", role: "Operasyon" }} />
      {content}
    </Stack>
  );
}
