void automation.putTypeOfApplicantToLoanApp(Int appid,String app_state,Int LoanApplicationID)
{
dmp = Map();
dmp.put("From","Deluge Function");
dmp.put("Function Name","Update _Addresses");
dmp.put("Name","putTypeOfApplicantToLoanApp");
try 
{
	res = Map();
	res = zoho.crm.getRecordById("Contacts",appid);
	// Kyc_address_changed = false;
	// ca_address_changed = false;
	// pa_address_changed = false;
	// ba_address_changed = false;
	// registered_office_address_changed = false;
	// factory_address_changed = false;
	// godown_address_changed = false;
	// branch_office_address_changed = false;
	//info res;
	updaterec = Map();
	//Kyc Address
	if(res.get("House_Flat_Shop_Unit_No1") != null)
	{
		kyc_add = res.get("House_Flat_Shop_Unit_No1") + ', ' + res.get("Address_Line_1") + ', ' + res.get("Address_Line_2") + ', ' + res.get("Landmark") + ', ' + res.get("Area_or_Locality") + ", " + res.get("City2") + ", " + res.get("Kyc_State") + " - " + ifnull(ifnull(res.getJSON("Pincode"),Map()).getJSON("name"),"");
		kyc_pincode = ifnull(ifnull(res.getJSON("Pincode"),Map()).getJSON("name"),"");
		updaterec.put("Kyc_Address",kyc_add);
		updaterec.put("Kyc_Pincode",kyc_pincode);
		if(app_state == "Send Back")
		{
			if(kyc_add != res.get("Kyc_Address"))
			{
				Kyc_address_changed = true;
			}
		}
	}
	//communication address
	if(res.get("Communication_House_Flat_Shop_Unit_No") != null)
	{
		com_add = res.get("Communication_House_Flat_Shop_Unit_No") + ', ' + res.get("Communication_Address_Line1") + ', ' + res.get("Communication_Address_Line2") + ', ' + res.get("Communication_Landmark") + ', ' + res.get("Communication_Area_of_Locality") + ", " + res.get("Communication_District") + ", " + res.get("Communication_City") + ", " + res.get("Communication_State_UT") + " - " + res.get("CA_Pincode").get("name");
		com_pincode = res.get("CA_Pincode").get("name");
		updaterec.put("Communication_Address",com_add);
		updaterec.put("Communication_Pincode1",com_pincode);
		if(app_state == "Send Back")
		{
			if(com_add != res.get("Communication_Address"))
			{
				ca_address_changed = true;
				if(res.get("Loan_Type") == "Personal Loan" || res.get("Loan_Type") == "Professional Loan")
				{
					ps_data = zoho.crm.getRelatedRecords("Post_Sanction","Accounts",LoanApplicationID);
					if(!ps_data.isEmpty())
					{
						info ps_data.get(0).get("Esign_Status");
						ps_id = ps_data.get(0).get("id");
						info ps_id;
						value = Map();
						value.put("Esign_Status","");
						value.put("Esign_status_api_response","");
						info value;
						info zoho.crm.updateRecord("Post_Sanction",ps_id,value);
					}
				}
			}
		}
	}
	//Permanent Address
	if(res.get("House_Flat_Shop_Unit_No") != null)
	{
		perm_add = res.get("House_Flat_Shop_Unit_No") + ', ' + res.get("Address_1") + ', ' + res.get("Address_2") + ', ' + res.get("Landmark1") + ', ' + res.get("Area_or_Locality1") + ", " + res.get("PA_District1") + ", " + res.get("PA_City1") + ", " + res.get("PA_State1") + " - " + res.get("PA_Pincode").get("name");
		perm_pincode = res.get("PA_Pincode").get("name");
		updaterec.put("Permanent_Address",perm_add);
		updaterec.put("Permanent_Pincode",perm_pincode);
		if(app_state == "Send Back")
		{
			if(perm_add != res.get("Permanent_Address"))
			{
				pa_address_changed = true;
			}
		}
	}
	//Business address
	if(res.get("Address") != null)
	{
		bus_add = res.get("Address") + ' - ' + ifnull(ifnull(res.getJSON("BA_Pincode"),Map()).getJSON("name"),"");
		bus_pincode = ifnull(ifnull(res.getJSON("BA_Pincode"),Map()).getJSON("name"),"");
		updaterec.put("Primary_Business_Address",bus_add);
		updaterec.put("Business_Pincode",bus_pincode);
		if(app_state == "Send Back")
		{
			if(bus_add != res.get("Primary_Business_Address"))
			{
				ba_address_changed = true;
				if(res.get("Loan_Type") == "Business Loan")
				{
					ps_data = zoho.crm.getRelatedRecords("Post_Sanction","Accounts",LoanApplicationID);
					if(!ps_data.isEmpty())
					{
						info ps_data.get(0).get("Esign_Status");
						ps_id = ps_data.get(0).get("id");
						info ps_id;
						value = Map();
						value.put("Esign_Status","");
						value.put("Esign_status_api_response","");
						info value;
						info zoho.crm.updateRecord("Post_Sanction",ps_id,value);
					}
				}
			}
		}
	}
	//add business address
	for each  rec in res.get("Add_Business_Address")
	{
		info rec + "row";
		//Registered office address
		if(rec.get("Business_Address_Type") == "Registered Office Address")
		{
			regi_off_add = rec.get("AddressLine_1") + ', ' + rec.get("AddressLine_2") + ', ' + rec.get("LandMark") + ', ' + rec.get("City") + ', ' + rec.get("State") + " - " + ifnull(ifnull(rec.getJSON("Pincode"),Map()).getJSON("name"),"");
			regi_off_pincode = ifnull(ifnull(rec.getJSON("Pincode"),Map()).getJSON("name"),"");
			updaterec.put("Registered_Office_Address",regi_off_add);
			updaterec.put("Registered_Office_Pincode",regi_off_pincode);
			if(app_state == "Send Back")
			{
				if(regi_off_add != res.get("Registered_Office_Address"))
				{
					registered_office_address_changed = true;
				}
			}
		}
		//Branch office
		if(rec.get("Business_Address_Type") == "Branch Office Address")
		{
			branch_off_add = rec.get("AddressLine_1") + ', ' + rec.get("AddressLine_2") + ', ' + rec.get("LandMark") + ', ' + rec.get("City") + ', ' + rec.get("State") + " - " + ifnull(ifnull(rec.getJSON("Pincode"),Map()).getJSON("name"),"");
			branch_off_pincode = ifnull(ifnull(rec.getJSON("Pincode"),Map()).getJSON("name"),"");
			updaterec.put("Branch_Office_Address",branch_off_add);
			updaterec.put("Branch_Office_Pincode",branch_off_pincode);
			if(app_state == "Send Back")
			{
				if(branch_off_add != res.get("Branch_Office_Address"))
				{
					branch_office_address_changed = true;
				}
			}
		}
		//Factory address
		if(rec.get("Business_Address_Type") == "Factory Address")
		{
			factory_off_add = rec.get("AddressLine_1") + ', ' + rec.get("AddressLine_2") + ', ' + rec.get("LandMark") + ', ' + rec.get("City") + ', ' + rec.get("State") + " - " + ifnull(ifnull(rec.getJSON("Pincode"),Map()).getJSON("name"),"");
			factory_off_pincode = ifnull(ifnull(rec.getJSON("Pincode"),Map()).getJSON("name"),"");
			updaterec.put("Factory_Address",factory_off_add);
			updaterec.put("Factory_Address_Pincode",factory_off_pincode);
			if(app_state == "Send Back")
			{
				if(factory_off_add != res.get("Factory_Address"))
				{
					factory_address_changed = true;
				}
			}
		}
		//Godown address
		if(rec.get("Business_Address_Type") == "Godown Address")
		{
			godown_add = rec.get("AddressLine_1") + ', ' + rec.get("AddressLine_2") + ', ' + rec.get("LandMark") + ', ' + rec.get("City") + ', ' + rec.get("State") + " - " + ifnull(ifnull(rec.getJSON("Pincode"),Map()).getJSON("name"),"");
			godown_add_pincode = ifnull(ifnull(rec.getJSON("Pincode"),Map()).getJSON("name"),"");
			updaterec.put("Godown_Address",godown_add);
			updaterec.put("Godown_Address_Pincode",godown_add_pincode);
			if(app_state == "Send Back")
			{
				if(godown_add != res.get("Godown_Address"))
				{
					godown_address_changed = true;
				}
			}
		}
	}
	info "kyc address >>" + kyc_add + " " + kyc_pincode;
	info "comm address >>" + com_add + " " + com_pincode;
	info "perm address >>" + perm_add + " " + perm_pincode;
	info "bus add address >>" + bus_add + " " + bus_pincode;
	info "regi_off_add address >>" + regi_off_add + " " + regi_off_pincode;
	info "branch_off_add address >>" + branch_off_add + " " + branch_off_pincode;
	info "factory_off_add address >>" + factory_off_add + " " + factory_off_pincode;
	info "godown_add address >>" + godown_add + " " + godown_add_pincode;
	// updaterec.put("Communication_Address_Changed",ca_address_changed);
	// updaterec.put("Business_Address_Changed",ba_address_changed);
	// updaterec.put("Registered_Office_Address_Changed",registered_office_address_changed);
	// updaterec.put("Branch_Office_Address_Changed",branch_office_address_changed);
	// updaterec.put("Factory_Address_Changed",factory_address_changed);
	// updaterec.put("Godown_Address_Changed",godown_address_changed);
	// updaterec.put("Kyc_Address",kycadd);
	// updaterec.put("Communication_Address",comadd);
	// updaterec.put("Permanent_Address",peradd);
	update = zoho.crm.updateRecord("Contacts",appid,updaterec);
	info update + "here";
	try 
	{
		if(res.get("Industry_Type") != null)
		{
			industry = zoho.crm.searchRecords("Industry_Master","(Name:equals:" + res.get("Industry_Type") + ")");
			info industry;
			if(industry.size() > 0)
			{
				updaterec.put("Amber_industry",industry.get(0).get("Amber"));
				updaterec.put("Negative_Industry",industry.get(0).get("Negative_Industries"));
			}
		}
		update = zoho.crm.updateRecord("Contacts",appid,updaterec);
		info update;
	}
	catch (e)
	{
		emp = Map();
		emp.put("details",dmp);
		emp.put("error_message",e.toString());
		emp.put("action_performed",">Industry Type Checking");
		info emp;
		info standalone.Client_Script_Assistance_Error_message(emp,"Error_Message");
	}
	//Combine FI Statusses workflow -------------------------------------------------
	LoanApplicationID = LoanApplicationID;
	applicantID = appid;
	lares = zoho.crm.getRecordById("Accounts",LoanApplicationID);
	//info res;
	update = Map();
	if(lares.get('Loan_Product_Type') != null)
	{
		update.put("LA_LoanType",lares.get('Loan_Product_Type'));
	}
	if(lares.get('Constitution_Type') != null)
	{
		update.put("LA_ConstitutionType",lares.get('Constitution_Type'));
	}
	if(lares.get('Loan_Application_No') != null)
	{
		update.put("LA_LeadID",lares.get('Loan_Application_No'));
	}
	if(lares.get('Entity_PAN') != null)
	{
		update.put("LA_PAN_Number",lares.get('Entity_PAN'));
	}
	if(lares.get('Product_Program') != null)
	{
		update.put("LA_Product_Program",lares.get('Product_Program'));
	}
	update.put("Record_No",applicantID.toString());
	update.put("Loan_Application_Record_ID",LoanApplicationID.toString());
	info applicantID;
	res = Map();
	res = zoho.crm.getRecordById("Contacts",applicantID);
	own_id = ifnull(ifnull(res.getJSON("Owner"),Map()).getJSON("id"),"");
	urec = zoho.crm.searchRecords("HRMIS","((User_ID:equals:" + own_id + "))");
	current_role = "DSA";
	if(urec.size() > 0)
	{
		for each  ur in urec
		{
			if(ifnull(ur.getJSON("Roles"),List()).toString().containsIgnoreCase("DSA"))
			{
				current_role = "DSA";
			}
			else if(ifnull(ur.getJSON("Roles"),List()).toString().containsIgnoreCase("DST"))
			{
				current_role = "DST";
			}
			else if(ifnull(ur.getJSON("Roles"),List()).toString().containsIgnoreCase("RM"))
			{
				current_role = "RM";
			}
			else if(ifnull(ur.getJSON("Roles"),List()).toString().containsIgnoreCase("SM"))
			{
				current_role = "SM";
			}
			else if(ifnull(ur.getJSON("Roles"),List()).toString().containsIgnoreCase("SALES_COORDINATOR"))
			{
				current_role = "SALES_COORDINATOR";
			}
			else if(ifnull(ur.getJSON("Roles"),List()).toString().containsIgnoreCase("COE"))
			{
				current_role = "COE";
			}
		}
	}
	fun_para = Map();
	fun_para.put("upid",1);
	fun_para.put("lid",LoanApplicationID);
	fun_para.put("lno",ifnull(lares.getJSON("Loan_Application_No"),""));
	fun_para.put("mod","Contacts");
	fun_para.put("rid",applicantID);
	fun_para.put("role",current_role);
	fun_para.put("stage",ifnull(lares.getJSON("Application_Stage"),""));
	fun_para.put("uid",own_id);
	fun_para.put("auth_type","oauth");
	resp = invokeurl
	[
		url :"https://sandbox.zohoapis.in/crm/v2/functions/user_update_processing1/actions/execute"
		type :POST
		parameters:fun_para
		connection:"zohocrmall"
	];
	//info res;
	//Financial Co-applicant
	//coapp[i].Co_Applicant_background == "BL Non-Sole Prop Financial" || 
	//                 coapp[i].Co_Applicant_background == "BL Sole Prop Financial" || 
	//                 coapp[i].Co_Applicant_background == "PL Financial" || 
	//                 coapp[i].Co_Applicant_background == "PL SENP Financial" || 
	//                 coapp[i].Co_Applicant_background == "PR Financial")
	if(res.get("Applicants_Type") == "Co-applicant")
	{
		// 		if(res.get("Co_Applicant_background") == "BL Non-Sole Prop Financial" || res.get("Co_Applicant_background") == "BL Sole Prop Financial" || res.get("Co_Applicant_background") == "PL Financial" || res.get("Co_Applicant_background") == "PL SENP Financial" || res.get("Co_Applicant_background") == "PR Financial")
		//CTLZ-22362
		if(res.get("Co_Applicant_background").containsIgnoreCase("Financial") && !res.get("Co_Applicant_background").containsIgnoreCase("Non Financial"))
		{
			//CTLZ-22362
			update.put("Financial_Co_applicant",true);
		}
	}
	if(res.get("Applicants_Type") == "Applicant")
	{
		if(res.get("Loan_Type") == "Personal Loan")
		{
			update.put("Professional_FI","N/A");
			update.put("Professional_Address_PD","N/A");
			try 
			{
				if(res.get("Applicant_Employment_Type") == "Self Employed Non Professional")
				{
					update.put("Office_Address_FI","N/A");
					update.put("Office_Address_PD","N/A");
				}
				if(res.get("Applicant_Employment_Type") == "Salaried")
				{
					update.put("Business_Address_FI","N/A");
					update.put("Business_Address_PD","N/A");
				}
			}
			catch (e)
			{
				emp = Map();
				emp.put("details",dmp);
				emp.put("error_message",e.toString());
				emp.put("action_performed",">Applicant_Employment_Type Checking");
				info emp;
				info standalone.Client_Script_Assistance_Error_message(emp,"Error_Message");
			}
		}
		if(res.get("Loan_Type") == "Professional Loan")
		{
			update.put("Office_Address_FI","N/A");
			update.put("Business_Address_FI","N/A");
			//
			update.put("Office_Address_PD","N/A");
			update.put("Business_Address_PD","N/A");
		}
		if(res.get("Loan_Type") == "Business Loan" && res.get("Constitution_Type") == "Sole Proprietor")
		{
			update.put("Professional_FI","N/A");
			update.put("Office_Address_FI","N/A");
			//
			update.put("Professional_Address_PD","N/A");
			update.put("Office_Address_PD","N/A");
		}
		if(res.get("Loan_Type") == "Business Loan" && res.get("Constitution_Type") != "Sole Proprietor" && res.get("Constitution_Type") != null)
		{
			update.put("Professional_FI","N/A");
			update.put("Office_Address_FI","N/A");
			update.put("KYC_Address_FI","N/A");
			update.put("Communication_Address_FI","N/A");
			update.put("Permanent_Address_FI","N/A");
			//
			update.put("Professional_Address_PD","N/A");
			update.put("Office_Address_PD","N/A");
		}
	}
	if(res.get("Applicants_Type") == "Co-applicant")
	{
		if(res.get("Co_Applicant_Constitution_Type") == "Sole Proprietor")
		{
			update.put("Professional_FI","N/A");
			update.put("Office_Address_FI","N/A");
			//
			update.put("Professional_Address_PD","N/A");
			update.put("Office_Address_PD","N/A");
		}
		if(res.get("Co_Applicant_Constitution_Type") != "Sole Proprietor" && res.get("Co_Applicant_Constitution_Type") != null)
		{
			update.put("Professional_FI","N/A");
			update.put("Office_Address_FI","N/A");
			update.put("KYC_Address_FI","N/A");
			update.put("Communication_Address_FI","N/A");
			update.put("Permanent_Address_FI","N/A");
			//
			update.put("Professional_Address_PD","N/A");
			update.put("Office_Address_PD","N/A");
		}
		if(res.get("Co_Applicant_Employment_Type") == "Salaried")
		{
			update.put("Professional_FI","N/A");
			update.put("Business_Address_FI","N/A");
			//
			update.put("Professional_Address_PD","N/A");
			update.put("Business_Address_PD","N/A");
		}
		if(res.get("Co_Applicant_Employment_Type") == "Self Employed Professional")
		{
			update.put("Office_Address_FI","N/A");
			update.put("Business_Address_FI","N/A");
			//
			update.put("Office_Address_PD","N/A");
			update.put("Business_Address_PD","N/A");
		}
		if(res.get("Co_Applicant_Employment_Type") != "Self Employed Professional" && res.get("Co_Applicant_Employment_Type") != "Salaried" && res.get("Co_Applicant_Employment_Type") != null)
		{
			update.put("Professional_FI","N/A");
			update.put("Business_Address_FI","N/A");
			//
			update.put("Professional_Address_PD","N/A");
			update.put("Business_Address_PD","N/A");
		}
		if(res.get("Co_Applicant_Employment_Type") == "Self Employed Non Professional")
		{
			update.put("Office_Address_FI","N/A");
			update.put("Professional_FI","N/A");
			//
			update.put("Office_Address_PD","N/A");
			update.put("Professional_Address_PD","N/A");
		}
	}
	if(res.get("Applicants_Type") == "Guarantor")
	{
		if(res.get("Guarantor_Constitution_Type") == "Sole Proprietor")
		{
			update.put("Professional_FI","N/A");
			update.put("Office_Address_FI","N/A");
			//
			update.put("Professional_Address_PD","N/A");
			update.put("Office_Address_PD","N/A");
		}
		if(res.get("Guarantor_Constitution_Type") != "Sole Proprietor" && res.get("Guarantor_Constitution_Type") != null)
		{
			update.put("Professional_FI","N/A");
			update.put("Office_Address_FI","N/A");
			update.put("KYC_Address_FI","N/A");
			update.put("Communication_Address_FI","N/A");
			update.put("Permanent_Address_FI","N/A");
			//
			update.put("Professional_Address_PD","N/A");
			update.put("Office_Address_PD","N/A");
		}
		if(res.get("Guarantor_Employment_Type") == "Salaried")
		{
			update.put("Professional_FI","N/A");
			update.put("Business_Address_FI","N/A");
			//
			update.put("Professional_Address_PD","N/A");
			update.put("Business_Address_PD","N/A");
		}
		if(res.get("Guarantor_Employment_Type") == "Self Employed Professional")
		{
			update.put("Office_Address_FI","N/A");
			update.put("Business_Address_FI","N/A");
			//
			update.put("Office_Address_PD","N/A");
			update.put("Business_Address_PD","N/A");
		}
		if(res.get("Guarantor_Employment_Type") != "Self Employed Professional" && res.get("Guarantor_Employment_Type") != "Salaried" && res.get("Guarantor_Employment_Type") != null)
		{
			update.put("Professional_FI","N/A");
			update.put("Business_Address_FI","N/A");
			//
			update.put("Professional_Address_PD","N/A");
			update.put("Business_Address_PD","N/A");
		}
		if(res.get("Guarantor_Employment_Type") == "Self Employed Non Professional")
		{
			update.put("Office_Address_FI","N/A");
			update.put("Professional_FI","N/A");
			//
			update.put("Office_Address_PD","N/A");
			update.put("Professional_Address_PD","N/A");
		}
	}
	// ----------------------------------------------------- PD Additional Address Update Applicant ------------------------------------------
	try 
	{
		if(isNull(res.getJSON("Branch_Office_Address")))
		{
			update.put("Branch_Office_Address_PD","N/A");
			update.put("Branch_Office_Address_FI","N/A");
		}
		if(isNull(res.getJSON("Registered_Office_Address")))
		{
			update.put("Registered_Office_Address_FI","N/A");
			update.put("Registered_Office_Address_PD","N/A");
		}
		if(isNull(res.getJSON("Factory_Address")))
		{
			update.put("Factory_Address_FI","N/A");
			update.put("Factory_Address_PD","N/A");
		}
		if(isNull(res.getJSON("Godown_Address")))
		{
			update.put("Godown_Address_FI","N/A");
			update.put("Godown_Address_PD","N/A");
		}
	}
	catch (e)
	{
		emp = Map();
		emp.put("details",dmp);
		emp.put("error_message",e.toString());
		emp.put("action_performed",">PD Additional Address Update Applicant");
		info emp;
		info standalone.Client_Script_Assistance_Error_message(emp,"Error_Message");
	}
	info "Update" + update;
	// ----------------------------------------------------- PD Additional Address Update Applicant ------------------------------------------
	update_res = zoho.crm.updateRecord("Contacts",applicantID,update);
	info update_res;
}
catch (e)
{
	emp = Map();
	emp.put("details",dmp);
	emp.put("error_message",e.toString());
	emp.put("action_performed",">Update Addresses Overall catch");
	info emp;
	info standalone.Client_Script_Assistance_Error_message(emp,"Error_Message");
}
//
}
