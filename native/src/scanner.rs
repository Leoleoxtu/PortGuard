use tokio::net::TcpStream;
use tokio::time::{timeout, Duration};
use serde::{Deserialize, Serialize};
use std::net::{IpAddr, Ipv4Addr, SocketAddr};

#[derive(Serialize, Deserialize, Debug)]
pub struct PortResult {
    pub port: u16,
    pub status: String, // "open", "closed", "filtered" (although closed/filtered hard to distinguish without raw sockets, we will assume "open" vs "not open")
}

pub async fn scan_ports(ports: Vec<u16>) -> Vec<PortResult> {
    let mut results = Vec::new();
    let mut tasks = Vec::new();

    for port in ports {
        tasks.push(tokio::spawn(async move {
            let target = SocketAddr::new(IpAddr::V4(Ipv4Addr::new(127, 0, 0, 1)), port);
            // 200ms timeout for local scan should be enough
             match timeout(Duration::from_millis(200), TcpStream::connect(target)).await {
                Ok(Ok(_)) => PortResult { port, status: "open".to_string() },
                _ => PortResult { port, status: "closed".to_string() },
            }
        }));
    }

    // Await all and collect
    for task in tasks {
        if let Ok(res) = task.await {
            results.push(res);
        }
    }

    results
}
