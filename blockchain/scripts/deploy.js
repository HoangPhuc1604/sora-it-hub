const { ethers, run } = require("hardhat");

async function main() {
  console.log("Starting deployment...");

  // Get the deployer account
  const [deployer] = await ethers.getSigners();
  console.log("Deploying contracts with the account:", deployer.address);
  console.log(
    "Account balance:",
    ethers.formatEther(await ethers.provider.getBalance(deployer.address)),
    "ETH"
  );

  // Deployment parameters
  const NFT_NAME = "Sora IT Hub NFT";
  const NFT_SYMBOL = "SORA";
  const BASE_URI =
    process.env.BASE_URI || "https://api.sora-it-hub.com/metadata/";
  const ROYALTY_RECIPIENT = process.env.ROYALTY_RECIPIENT || deployer.address;
  const ROYALTY_PERCENTAGE = process.env.ROYALTY_PERCENTAGE || 250; // 2.5%
  const PLATFORM_FEE_PERCENTAGE = process.env.PLATFORM_FEE_PERCENTAGE || 250; // 2.5%

  console.log("Deployment parameters:");
  console.log("NFT Name:", NFT_NAME);
  console.log("NFT Symbol:", NFT_SYMBOL);
  console.log("Base URI:", BASE_URI);
  console.log("Royalty Recipient:", ROYALTY_RECIPIENT);
  console.log("Royalty Percentage:", ROYALTY_PERCENTAGE, "basis points");
  console.log(
    "Platform Fee Percentage:",
    PLATFORM_FEE_PERCENTAGE,
    "basis points"
  );

  try {
    // Deploy SoraITHubNFT contract
    console.log("\n📦 Deploying SoraITHubNFT...");
    const SoraITHubNFT = await ethers.getContractFactory("SoraITHubNFT");
    const nftContract = await SoraITHubNFT.deploy(
      NFT_NAME,
      NFT_SYMBOL,
      BASE_URI,
      ROYALTY_RECIPIENT,
      ROYALTY_PERCENTAGE
    );

    await nftContract.waitForDeployment();
    const nftAddress = await nftContract.getAddress();
    console.log("✅ SoraITHubNFT deployed to:", nftAddress);

    // Deploy SoraMarketplace contract
    console.log("\n📦 Deploying SoraMarketplace...");
    const SoraMarketplace = await ethers.getContractFactory("SoraMarketplace");
    const marketplace = await SoraMarketplace.deploy();

    await marketplace.waitForDeployment();
    const marketplaceAddress = await marketplace.getAddress();
    console.log("✅ SoraMarketplace deployed to:", marketplaceAddress);

    // Set up cross-references
    console.log("\n⚙️ Setting up contract connections...");

    console.log("Setting marketplace address in NFT contract...");
    const setMarketplaceTx = await nftContract.setMarketplace(
      marketplaceAddress
    );
    await setMarketplaceTx.wait();
    console.log("✅ Marketplace address set in NFT contract");

    console.log("Setting NFT contract address in marketplace...");
    const setNFTContractTx = await marketplace.setNFTContract(nftAddress);
    await setNFTContractTx.wait();
    console.log("✅ NFT contract address set in marketplace");

    // Set platform fee
    console.log("Setting platform fee percentage...");
    const setPlatformFeeTx = await marketplace.setPlatformFeePercentage(
      PLATFORM_FEE_PERCENTAGE
    );
    await setPlatformFeeTx.wait();
    console.log("✅ Platform fee percentage set");

    // Verify deployment
    console.log("\n🔍 Verifying deployment...");

    // Check NFT contract
    const nftName = await nftContract.name();
    const nftSymbol = await nftContract.symbol();
    const nftOwner = await nftContract.owner();
    const nftMarketplace = await nftContract.marketplace();

    console.log("NFT Contract verification:");
    console.log("  Name:", nftName);
    console.log("  Symbol:", nftSymbol);
    console.log("  Owner:", nftOwner);
    console.log("  Marketplace:", nftMarketplace);

    // Check marketplace contract
    const marketplaceOwner = await marketplace.owner();
    const marketplaceNFT = await marketplace.nftContract();
    const platformFee = await marketplace.platformFeePercentage();

    console.log("Marketplace Contract verification:");
    console.log("  Owner:", marketplaceOwner);
    console.log("  NFT Contract:", marketplaceNFT);
    console.log("  Platform Fee:", platformFee, "basis points");

    // Save deployment info
    const network = await ethers.provider.getNetwork();
    const deploymentInfo = {
      network: {
        name: network.name,
        chainId: Number(network.chainId),
      },
      deployer: deployer.address,
      timestamp: new Date().toISOString(),
      contracts: {
        SoraITHubNFT: {
          address: nftAddress,
          constructor: {
            name: NFT_NAME,
            symbol: NFT_SYMBOL,
            baseURI: BASE_URI,
            royaltyRecipient: ROYALTY_RECIPIENT,
            royaltyPercentage: ROYALTY_PERCENTAGE,
          },
        },
        SoraMarketplace: {
          address: marketplaceAddress,
          constructor: {},
          configuration: {
            nftContract: nftAddress,
            platformFeePercentage: PLATFORM_FEE_PERCENTAGE,
          },
        },
      },
    };

    console.log("\n📋 Deployment Summary:");
    console.log(
      "Network:",
      deploymentInfo.network.name,
      `(Chain ID: ${deploymentInfo.network.chainId})`
    );
    console.log("Deployer:", deploymentInfo.deployer);
    console.log("Timestamp:", deploymentInfo.timestamp);
    console.log("\nContract Addresses:");
    console.log("SoraITHubNFT:", nftAddress);
    console.log("SoraMarketplace:", marketplaceAddress);

    // Write deployment info to file
    const fs = require("fs");
    const path = require("path");

    const deploymentsDir = path.join(__dirname, "..", "deployments");
    if (!fs.existsSync(deploymentsDir)) {
      fs.mkdirSync(deploymentsDir, { recursive: true });
    }

    const deploymentFile = path.join(
      deploymentsDir,
      `deployment-${deploymentInfo.network.chainId}-${Date.now()}.json`
    );
    fs.writeFileSync(deploymentFile, JSON.stringify(deploymentInfo, null, 2));

    console.log("\n💾 Deployment info saved to:", deploymentFile);

    // Verify contracts on Etherscan (if not local network)
    if (
      deploymentInfo.network.chainId !== 1337 &&
      deploymentInfo.network.chainId !== 31337
    ) {
      console.log("\n🔗 Verifying contracts on Etherscan...");

      try {
        // Wait a bit for the contracts to be indexed
        console.log("Waiting for contracts to be indexed...");
        await new Promise((resolve) => setTimeout(resolve, 30000));

        console.log("Verifying SoraITHubNFT...");
        await run("verify:verify", {
          address: nftAddress,
          constructorArguments: [
            NFT_NAME,
            NFT_SYMBOL,
            BASE_URI,
            ROYALTY_RECIPIENT,
            ROYALTY_PERCENTAGE,
          ],
        });
        console.log("✅ SoraITHubNFT verified on Etherscan");

        console.log("Verifying SoraMarketplace...");
        await run("verify:verify", {
          address: marketplaceAddress,
          constructorArguments: [],
        });
        console.log("✅ SoraMarketplace verified on Etherscan");
      } catch (error) {
        console.log("❌ Etherscan verification failed:", error.message);
        console.log("You can verify manually using:");
        console.log(
          `npx hardhat verify --network ${deploymentInfo.network.name} ${nftAddress} "${NFT_NAME}" "${NFT_SYMBOL}" "${BASE_URI}" "${ROYALTY_RECIPIENT}" ${ROYALTY_PERCENTAGE}`
        );
        console.log(
          `npx hardhat verify --network ${deploymentInfo.network.name} ${marketplaceAddress}`
        );
      }
    }

    console.log("\n🎉 Deployment completed successfully!");
    console.log("\nNext steps:");
    console.log("1. Update your frontend with the new contract addresses");
    console.log("2. Configure your backend API to interact with the contracts");
    console.log("3. Test the integration with a few posts");
    console.log("4. Set up monitoring and analytics");

    return {
      nftContract: nftAddress,
      marketplace: marketplaceAddress,
      deployer: deployer.address,
    };
  } catch (error) {
    console.error("❌ Deployment failed:", error);
    process.exit(1);
  }
}

// We recommend this pattern to be able to use async/await everywhere
// and properly handle errors.
if (require.main === module) {
  main()
    .then(() => process.exit(0))
    .catch((error) => {
      console.error(error);
      process.exit(1);
    });
}

module.exports = main;
